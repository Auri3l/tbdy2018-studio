import { GRAVITY } from './constants';
import { evalRa, evalSae, evalSaR } from './hazard';
import { computeB1WeakStoryInfo } from './irregularities';
import { matVec, solveLinear } from './mechanics';
import type {
  BuildingInput,
  ClassificationResult,
  ComplianceCheck,
  DirectionMechanics,
  DirectionSeismicResult,
  MassAndStiffnessResult,
  SpectrumParams,
  StoryForceRow,
} from './types';

function computeEmpiricalPeriod(
  input: BuildingInput,
  hn: number,
  isX: boolean
): { tpA: number; ct: number; atEquiv: number } {
  const sys = input.systemId;
  if (sys === 'A13') {
    const nWalls = isX ? input.nWallsX : input.nWallsY;
    const lw = isX ? input.wallLengthX : input.wallLengthY;
    const awj = input.wallThickness * lw;
    const ratio = Math.min(0.2 + Math.pow(lw / Math.max(hn, 0.1), 2), 0.9);
    const atEquiv = Math.max(nWalls * awj * ratio, 0.01);
    const ct = Math.min(0.1 / Math.sqrt(atEquiv), 0.07);
    return { tpA: ct * Math.pow(hn, 0.75), ct, atEquiv };
  }
  const ct = sys === 'A11' || sys === 'A31' ? 0.10 : 0.07;
  return { tpA: ct * Math.pow(hn, 0.75), ct, atEquiv: 0 };
}

export function computeDirectionSeismic(
  input: BuildingInput,
  dd2: SpectrumParams,
  classification: ClassificationResult,
  massStiff: MassAndStiffnessResult,
  mech: DirectionMechanics,
  isX: boolean
): DirectionSeismicResult {
  const N = input.stories;
  const stories = massStiff.stories;
  const m = stories.map((s) => s.mi);
  const H = stories.map((s) => s.Hi);
  const mh = stories.map((s) => s.mi * s.Hi);
  const sumMH = mh.reduce((a, b) => a + b, 0);

  // 1. Rayleigh Period Eq. (4.26) using fictitious triangular load summing to 100 kN
  const Ff = mh.map((val) => (100 * val) / sumMH);
  const df = solveLinear(mech.Ktot, Ff);
  const numRay = m.reduce((acc, mi, i) => acc + mi * df[i] * df[i], 0);
  const denRay = Ff.reduce((acc, fi, i) => acc + fi * df[i], 0);
  const tpRayleigh = 2 * Math.PI * Math.sqrt(Math.max(numRay / Math.max(denRay, 1e-9), 1e-6));

  // 2. Empirical Period Eq. (4.27) & Cap §4.7.3.2
  const { tpA, ct, atEquiv } = computeEmpiricalPeriod(input, classification.hn, isX);
  const tpLimit = 1.4 * tpA;
  const isPeriodCapped = tpRayleigh > tpLimit;
  const tpBaseShear = Math.min(tpRayleigh, tpLimit);

  // 3. Overturning share under triangular load (independent of scalar VtE)
  const fWallFict = matVec(mech.Kwall, df);
  const m0Fict = Ff.reduce((acc, fi, i) => acc + fi * H[i], 0);
  const mDevFict = fWallFict.reduce((acc, fi, i) => acc + fi * H[i], 0);
  const wallOverturningRatio = mech.hasWalls ? Math.max(0, Math.min(1, mDevFict / Math.max(m0Fict, 1e-9))) : 0;

  const nWallsDir = isX ? input.nWallsX : input.nWallsY;
  // Asymmetric wall share adjustment if wallAsymmetryRatio > 0
  const maxSingleWallRatio =
    mech.hasWalls && nWallsDir > 0
      ? (wallOverturningRatio / nWallsDir) * (1 + input.wallAsymmetryRatio * 0.8)
      : 0;
  const minEdgeAxisWallRatio =
    mech.hasWalls && nWallsDir >= 2
      ? (wallOverturningRatio / nWallsDir) * (1 - input.wallAsymmetryRatio * 0.8)
      : wallOverturningRatio;

  // 4. Effective R factor (§3.6.2.3 & §4.3.2.4)
  const rNominal = classification.system.R;
  let rEffective = rNominal;
  const notes: string[] = [];
  const notesTr: string[] = [];

  const dtsHigh = ['1', '1a', '2', '2a'].includes(classification.dts);
  if (
    mech.hasWalls &&
    dtsHigh &&
    (maxSingleWallRatio > 1 / 3 + 1e-6 || (nWallsDir >= 2 && minEdgeAxisWallRatio < 1 / 6 - 1e-6))
  ) {
    rEffective = rEffective * 0.8;
    notes.push('(4/5)R per §4.3.2.4');
    notesTr.push('§4.3.2.4 uyarınca (4/5)R');
  }

  const b1 = computeB1WeakStoryInfo(input);
  if (b1.minEtaC >= 0.6 && b1.minEtaC < 0.8) {
    rEffective = rEffective * (1.25 * b1.minEtaC);
    notes.push(`1.25·ηci·R (${b1.minEtaC.toFixed(2)}) per §3.6.2.3`);
    notesTr.push(`§3.6.2.3 uyarınca 1.25·ηci·R (${b1.minEtaC.toFixed(2)})`);
  }

  // 5. Base Shear Eq. (4.19)
  const saeBaseShear = evalSae(tpBaseShear, dd2);
  const raBaseShear = evalRa(tpBaseShear, rEffective, classification.system.D, classification.I, dd2.tb);
  const saRBaseShear = evalSaR(tpBaseShear, dd2, rEffective, classification.system.D, classification.I);

  const vteCalc = massStiff.totalMass * saRBaseShear * GRAVITY;
  const vteMin = 0.04 * massStiff.totalMass * classification.I * dd2.sds * GRAVITY;
  const minBaseShearControls = vteMin > vteCalc;
  const vte = Math.max(vteCalc, vteMin);

  // 6. Story Forces Eq. (4.21)–(4.25)
  const deltaFNE = 0.0075 * N * vte;
  const remainingV = vte - deltaFNE;
  const Fi = mh.map((val, i) => (remainingV * val) / sumMH + (i === N - 1 ? deltaFNE : 0));

  // Solve displacements & wall/frame split
  const uAvg = solveLinear(mech.Ktot, Fi);
  const fWall = matVec(mech.Kwall, uAvg);
  const fFrame = matVec(mech.Kframe, uAvg);

  // Cumulative story shear & overturning moment from top down
  const Vi = Array(N).fill(0);
  const Mi = Array(N).fill(0);
  const wallShear = Array(N).fill(0);
  const frameShear = Array(N).fill(0);

  let runV = 0;
  let runWallV = 0;
  let runFrameV = 0;
  for (let i = N - 1; i >= 0; i--) {
    runV += Fi[i];
    runWallV += fWall[i];
    runFrameV += fFrame[i];
    Vi[i] = runV;
    wallShear[i] = runWallV;
    frameShear[i] = runFrameV;

    // Moment at base of story i (level H[i] - h[i])
    const baseElev = H[i] - stories[i].hi;
    let mStory = 0;
    for (let k = i; k < N; k++) {
      mStory += Fi[k] * (H[k] - baseElev);
    }
    Mi[i] = mStory;
  }

  const m0 = Fi.reduce((acc, fi, i) => acc + fi * H[i], 0);
  const mDevTotal = fWall.reduce((acc, fi, i) => acc + fi * H[i], 0);

  // Modal SRSS Base Shear (§4.8) for comparison
  let modalSumSq = 0;
  for (let k = 0; k < mech.periods.length; k++) {
    const tk = mech.periods[k];
    const saRk = evalSaR(tk, dd2, rEffective, classification.system.D, classification.I);
    const vMode = massStiff.totalMass * mech.modalMassRatios[k] * saRk * GRAVITY;
    modalSumSq += vMode * vMode;
  }
  const modalSrssVte = Math.sqrt(modalSumSq);

  const storyRows: StoryForceRow[] = stories.map((s, i) => ({
    story: s.story,
    hi: s.hi,
    Hi: s.Hi,
    mi: s.mi,
    df: df[i],
    Fi: Fi[i],
    Vi: Vi[i],
    Mi: Mi[i],
    uAvg: uAvg[i],
    uWallShare: wallShear[i],
    uFrameShare: frameShear[i],
  }));

  return {
    tpRayleigh,
    tpEmpirical: tpA,
    ct,
    atEquiv,
    tpLimit,
    tpBaseShear,
    isPeriodCapped,
    rNominal,
    rEffective,
    rPenaltyNote: notes.length > 0 ? notes.join('; ') : null,
    rPenaltyNoteTr: notesTr.length > 0 ? notesTr.join('; ') : null,
    raBaseShear,
    saeBaseShear,
    saRBaseShear,
    vteCalc,
    vteMin,
    vte,
    minBaseShearControls,
    deltaFNE,
    m0,
    mDevTotal,
    wallOverturningRatio,
    maxSingleWallRatio,
    minEdgeAxisWallRatio,
    modalSrssVte,
    storyRows,
  };
}

export function buildSeismicForceChecks(
  classification: ClassificationResult,
  seismicX: DirectionSeismicResult,
  seismicY: DirectionSeismicResult
): ComplianceCheck[] {
  const checks: ComplianceCheck[] = [];
  const sys = classification.system;

  if (sys.id === 'A15') {
    const okX = seismicX.wallOverturningRatio > 0.40 && seismicX.wallOverturningRatio < 0.75;
    const okY = seismicY.wallOverturningRatio > 0.40 && seismicY.wallOverturningRatio < 0.75;
    checks.push({
      id: 'wall-overturning-4345',
      step: 6,
      clause: '§4.3.4.5 Eq.(4.2)',
      clauseTr: '§4.3.4.5 Denk.(4.2)',
      titleEn: 'Dual System Wall Overturning Share (0.40 < ΣM_DEV/M_0 < 0.75)',
      titleTr: 'Karma Sistem Perde Devrilme Momenti Oranı (0.40 < ΣM_DEV/M_0 < 0.75)',
      actual: `X: ${(seismicX.wallOverturningRatio * 100).toFixed(1)}%, Y: ${(seismicY.wallOverturningRatio * 100).toFixed(1)}%`,
      limit: '40% – 75%',
      status: okX && okY ? 'pass' : 'warn',
    });
  } else if (sys.id === 'A22' || sys.id === 'A33') {
    const okX = seismicX.wallOverturningRatio >= 0.75;
    const okY = seismicY.wallOverturningRatio >= 0.75;
    checks.push({
      id: 'wall-overturning-4346',
      step: 6,
      clause: '§4.3.4.6 Eq.(4.3)',
      clauseTr: '§4.3.4.6 Denk.(4.3)',
      titleEn: 'Mixed/Limited Wall Overturning Share (ΣM_DEV/M_0 ≥ 0.75)',
      titleTr: 'Karma/Sınırlı Sistem Perde Devrilme Oranı (ΣM_DEV/M_0 ≥ 0.75)',
      actual: `X: ${(seismicX.wallOverturningRatio * 100).toFixed(1)}%, Y: ${(seismicY.wallOverturningRatio * 100).toFixed(1)}%`,
      limit: '≥ 75%',
      status: okX && okY ? 'pass' : 'fail',
    });
  }

  return checks;
}
