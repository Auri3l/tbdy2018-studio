import { GRAVITY } from './constants';
import { evalSae, evalSaR } from './hazard';
import { solveLinear } from './mechanics';
import type {
  BuildingInput,
  ClassificationResult,
  ComplianceCheck,
  DirectionMechanics,
  DirectionSeismicResult,
  DriftAndPDeltaResult,
  DriftStoryRow,
  IrregularityResult,
  MassAndStiffnessResult,
  SpectrumParams,
} from './types';

function computeUncappedDisplacements(
  input: BuildingInput,
  dd2: SpectrumParams,
  classification: ClassificationResult,
  massStiff: MassAndStiffnessResult,
  mech: DirectionMechanics,
  seismic: DirectionSeismicResult
): number[] {
  // TBDY 2018 §4.9.1.1: Drift calculation omits 1.4*TpA cap AND omits 0.04*mt*I*Sds*g minimum base shear
  const N = input.stories;
  const mh = massStiff.stories.map((s) => s.mi * s.Hi);
  const sumMH = mh.reduce((a, b) => a + b, 0);

  const saR_drift = evalSaR(
    seismic.tpRayleigh,
    dd2,
    seismic.rEffective,
    classification.system.D,
    classification.I
  );
  const vteDrift = massStiff.totalMass * saR_drift * GRAVITY;
  const dFNE = 0.0075 * N * vteDrift;
  const Fi = mh.map((val, i) => ((vteDrift - dFNE) * val) / sumMH + (i === N - 1 ? dFNE : 0));
  return solveLinear(mech.Ktot, Fi);
}

export function computeDriftAndPDelta(
  input: BuildingInput,
  dd2: SpectrumParams,
  dd3: SpectrumParams,
  classification: ClassificationResult,
  massStiff: MassAndStiffnessResult,
  seismicX: DirectionSeismicResult,
  seismicY: DirectionSeismicResult,
  irregularities: IrregularityResult
): DriftAndPDeltaResult {
  const N = input.stories;
  const uDriftX = computeUncappedDisplacements(input, dd2, classification, massStiff, massStiff.dirX, seismicX);
  const uDriftY = computeUncappedDisplacements(input, dd2, classification, massStiff, massStiff.dirY, seismicY);

  // §4.9.1.4 lambda = Sae_DD3(Tp) / Sae_DD2(Tp)
  const lambdaX =
    evalSae(seismicX.tpRayleigh, dd3) / Math.max(evalSae(seismicX.tpRayleigh, dd2), 1e-6);
  const lambdaY =
    evalSae(seismicY.tpRayleigh, dd3) / Math.max(evalSae(seismicY.tpRayleigh, dd2), 1e-6);

  const kappa = 1.0; // Reinforced concrete building
  const driftLimit = input.infillType === 'rigid' ? 0.008 * kappa : 0.016 * kappa;

  const ch = 0.5; // §4.9.2.2 RC buildings
  const thetaLimit = (0.12 * classification.system.D) / (ch * seismicX.rEffective);

  // Cumulative story weights from top down for P-Delta
  const cumW: number[] = Array(N).fill(0);
  let wSum = 0;
  for (let i = N - 1; i >= 0; i--) {
    wSum += massStiff.stories[i].wi;
    cumW[i] = wSum;
  }

  const rows: DriftStoryRow[] = [];
  let maxDriftX = 0;
  let maxDriftY = 0;
  let maxThetaX = 0;
  let maxThetaY = 0;

  for (let i = 0; i < N; i++) {
    const hi = massStiff.stories[i].hi;
    const dRedX = uDriftX[i] - (i === 0 ? 0 : uDriftX[i - 1]);
    const dRedY = uDriftY[i] - (i === 0 ? 0 : uDriftY[i - 1]);

    // Torsional edge magnification from A1 factor eta_bi
    const etaBX = irregularities.rows[i].etaB_X;
    const etaBY = irregularities.rows[i].etaB_Y;

    const dEffX = (seismicX.rEffective / classification.I) * dRedX * etaBX;
    const dEffY = (seismicY.rEffective / classification.I) * dRedY * etaBY;

    const driftRatioX = (lambdaX * dEffX) / hi;
    const driftRatioY = (lambdaY * dEffY) / hi;
    maxDriftX = Math.max(maxDriftX, driftRatioX);
    maxDriftY = Math.max(maxDriftY, driftRatioY);

    // §4.9.2.1 P-Delta indicator uses average reduced drift from strength analysis
    const uAvgX_prev = i === 0 ? 0 : seismicX.storyRows[i - 1].uAvg;
    const uAvgY_prev = i === 0 ? 0 : seismicY.storyRows[i - 1].uAvg;
    const deltaAvgX = seismicX.storyRows[i].uAvg - uAvgX_prev;
    const deltaAvgY = seismicY.storyRows[i].uAvg - uAvgY_prev;

    const thetaII_X = (deltaAvgX * cumW[i]) / (Math.max(seismicX.storyRows[i].Vi, 1e-6) * hi);
    const thetaII_Y = (deltaAvgY * cumW[i]) / (Math.max(seismicY.storyRows[i].Vi, 1e-6) * hi);
    maxThetaX = Math.max(maxThetaX, thetaII_X);
    maxThetaY = Math.max(maxThetaY, thetaII_Y);

    rows.push({
      story: i + 1,
      hi,
      deltaReducedX: dRedX,
      deltaReducedY: dRedY,
      deltaEffX: dEffX,
      deltaEffY: dEffY,
      driftRatioX,
      driftRatioY,
      thetaII_X,
      thetaII_Y,
    });
  }

  const betaII_X =
    maxThetaX > thetaLimit
      ? Math.max(1.0, 0.88 + ((ch * seismicX.rEffective) / classification.system.D) * maxThetaX)
      : 1.0;
  const betaII_Y =
    maxThetaY > thetaLimit
      ? Math.max(1.0, 0.88 + ((ch * seismicY.rEffective) / classification.system.D) * maxThetaY)
      : 1.0;

  // §4.9.3 Seismic Joint Gap
  const rOverI = seismicX.rEffective / classification.I;
  const seismicJointAlpha = input.adjacentFloorsAligned ? 0.25 * rOverI : 0.5 * rOverI;
  const topUxMm = seismicX.storyRows[N - 1].uAvg * 1000;
  const topUyMm = seismicY.storyRows[N - 1].uAvg * 1000;
  const topDispMaxMm = Math.max(topUxMm, topUyMm);
  const seismicJointDispMm = seismicJointAlpha * Math.sqrt(2 * topDispMaxMm * topDispMaxMm);
  const extraFloors = classification.hn > 6 ? Math.ceil((classification.hn - 6) / 3) : 0;
  const seismicJointMinCodeMm = 30 + 10 * extraFloors;
  const seismicJointRequiredMm = Math.max(seismicJointDispMm, seismicJointMinCodeMm);

  const maxDrift = Math.max(maxDriftX, maxDriftY);
  const maxTheta = Math.max(maxThetaX, maxThetaY);

  const checks: ComplianceCheck[] = [
    {
      id: 'drift-491',
      step: 8,
      clause: input.infillType === 'rigid' ? '§4.9.1.3(a) Eq.(4.34a)' : '§4.9.1.3(b) Eq.(4.34b)',
      clauseTr: input.infillType === 'rigid' ? '§4.9.1.3(a) Denk.(4.34a)' : '§4.9.1.3(b) Denk.(4.34b)',
      titleEn: `Effective Interstory Drift Ratio (λ·δ_max / h_i ≤ ${driftLimit.toFixed(3)})`,
      titleTr: `Etkin Göreli Kat Ötelemesi Oranı (λ·δ_max / h_i ≤ ${driftLimit.toFixed(3)})`,
      actual: `X: ${(maxDriftX * 100).toFixed(3)}%, Y: ${(maxDriftY * 100).toFixed(3)}%`,
      limit: `≤ ${(driftLimit * 100).toFixed(2)}%`,
      status: maxDrift <= driftLimit ? 'pass' : 'fail',
    },
    {
      id: 'pdelta-492',
      step: 8,
      clause: '§4.9.2.2 Eq.(4.36)',
      clauseTr: '§4.9.2.2 Denk.(4.36)',
      titleEn: 'Second-Order P-Delta Stability (θ_II,max ≤ 0.12·D/(C_h·R))',
      titleTr: 'İkinci Mertebe P-Delta Kararlılığı (θ_II,max ≤ 0.12·D/(C_h·R))',
      actual: `θ_max = ${maxTheta.toFixed(4)} (β_II = ${Math.max(betaII_X, betaII_Y).toFixed(2)})`,
      limit: `≤ ${thetaLimit.toFixed(4)}`,
      status: maxTheta <= thetaLimit ? 'pass' : 'warn',
    },
  ];

  return {
    lambdaX,
    lambdaY,
    kappa,
    driftLimit,
    maxDriftX,
    maxDriftY,
    thetaLimit,
    maxThetaX,
    maxThetaY,
    betaII_X,
    betaII_Y,
    seismicJointAlpha,
    seismicJointMinCodeMm,
    seismicJointDispMm,
    seismicJointRequiredMm,
    rows,
    checks,
  };
}
