import {
  CONCRETE_GRADES,
  EFFECTIVE_STIFFNESS,
  GRAVITY,
  INFILL_UNIT_WEIGHT,
  LIVE_LOAD_N,
  RC_UNIT_WEIGHT,
  REBAR_GRADES,
  STRUCTURAL_SYSTEMS,
} from './constants';
import type { BuildingInput, DirectionMechanics, MassAndStiffnessResult, StoryMass } from './types';

// Gaussian elimination with partial pivoting for A * x = b
export function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (pivotRow !== col) {
      [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    }
    const diag = M[col][col];
    if (Math.abs(diag) < 1e-12) continue;
    for (let j = col; j <= n; j++) {
      M[col][j] /= diag;
    }
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

export function invertMatrix(A: number[][]): number[][] {
  const n = A.length;
  const aug = A.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > maxVal) {
        maxVal = Math.abs(aug[r][col]);
        pivotRow = r;
      }
    }
    if (pivotRow !== col) {
      [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
    }
    const diag = aug[col][col];
    if (Math.abs(diag) < 1e-14) continue;
    for (let j = 0; j < 2 * n; j++) aug[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = aug[r][col];
      for (let j = 0; j < 2 * n; j++) aug[r][j] -= factor * aug[col][j];
    }
  }
  return aug.map((row) => row.slice(n));
}

export function matVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((acc, a, j) => acc + a * v[j], 0));
}

// Jacobi symmetric eigensolver for M^-1/2 * K * M^-1/2
function solveModalEigen(K: number[][], m: number[]) {
  const n = m.length;
  const invSqrtM = m.map((mi) => 1 / Math.sqrt(Math.max(mi, 1e-6)));
  const A: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => K[i][j] * invSqrtM[i] * invSqrtM[j])
  );
  const V: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? 1 : 0))
  );

  for (let iter = 0; iter < 80; iter++) {
    let p = 0;
    let q = n > 1 ? 1 : 0;
    let maxOff = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(A[i][j]) > maxOff) {
          maxOff = Math.abs(A[i][j]);
          p = i;
          q = j;
        }
      }
    }
    if (maxOff < 1e-9 || p === q) break;

    const app = A[p][p];
    const aqq = A[q][q];
    const apq = A[p][q];
    const phi = 0.5 * Math.atan2(2 * apq, aqq - app);
    const c = Math.cos(phi);
    const s = Math.sin(phi);

    A[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
    A[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
    A[p][q] = 0;
    A[q][p] = 0;

    for (let r = 0; r < n; r++) {
      if (r === p || r === q) continue;
      const arp = A[r][p];
      const arq = A[r][q];
      A[r][p] = c * arp - s * arq;
      A[p][r] = A[r][p];
      A[r][q] = s * arp + c * arq;
      A[q][r] = A[r][q];
    }

    for (let r = 0; r < n; r++) {
      const vrp = V[r][p];
      const vrq = V[r][q];
      V[r][p] = c * vrp - s * vrq;
      V[r][q] = s * vrp + c * vrq;
    }
  }

  const totalMass = m.reduce((a, b) => a + b, 0);
  const modes = Array.from({ length: n }, (_, k) => {
    const lambda = Math.max(A[k][k], 1e-6);
    const omega = Math.sqrt(lambda);
    const period = (2 * Math.PI) / omega;
    // Recover physical mode shape phi = M^-1/2 * q
    const rawShape = Array.from({ length: n }, (_, i) => V[i][k] * invSqrtM[i]);
    // Normalize so top story = 1.0 (or max abs = 1.0 with positive top)
    const topSign = rawShape[n - 1] >= 0 ? 1 : -1;
    const maxAbs = Math.max(...rawShape.map(Math.abs), 1e-9);
    const shape = rawShape.map((val) => (val * topSign) / maxAbs);

    // Effective modal mass ratio: (sum m_i * phi_i)^2 / (sum m_i * phi_i^2 * M_total)
    const num = shape.reduce((acc, ph, i) => acc + m[i] * ph, 0);
    const genMass = shape.reduce((acc, ph, i) => acc + m[i] * ph * ph, 0);
    const massRatio = (num * num) / (Math.max(genMass, 1e-9) * totalMass);

    return { period, shape, massRatio };
  });

  modes.sort((a, b) => b.period - a.period);
  const top3 = modes.slice(0, Math.min(3, n));
  return {
    periods: top3.map((x) => x.period),
    modeShapes: top3.map((x) => x.shape),
    modalMassRatios: top3.map((x) => x.massRatio),
  };
}

function buildDirectionMechanics(
  N: number,
  h: number[],
  H: number[],
  m: number[],
  Ec: number,
  Gc: number,
  nCols: number,
  colB: number, // dimension perpendicular to bending
  colH: number, // dimension parallel to bending
  beamW: number,
  beamD: number,
  bayLen: number,
  nWallsStrong: number,
  wallT: number,
  wallLStrong: number,
  nWallsWeak: number,
  wallLWeak: number,
  infillStiffPerStory: number[]
): DirectionMechanics {
  const icEff = EFFECTIVE_STIFFNESS.frameColumnBending * ((colB * colH ** 3) / 12);
  const ibEff = EFFECTIVE_STIFFNESS.frameBeamBending * ((beamW * beamD ** 3) / 12);

  // Muto D-value story frame stiffness + optional rigid infill strut participation
  const kf: number[] = [];
  for (let i = 0; i < N; i++) {
    const kc = icEff / h[i];
    const kb = ibEff / bayLen;
    const kbar = (2 * 1.5 * kb) / (2 * kc);
    const alpha = i === 0 ? (0.5 + kbar) / (2 + kbar) : kbar / (2 + kbar);
    const kBare = nCols * alpha * ((12 * Ec * icEff) / h[i] ** 3);
    kf.push(kBare + infillStiffPerStory[i]);
  }

  const Kframe: number[][] = Array.from({ length: N }, () => Array(N).fill(0));
  for (let i = 0; i < N; i++) {
    Kframe[i][i] += kf[i];
    if (i > 0) {
      Kframe[i - 1][i - 1] += kf[i];
      Kframe[i][i - 1] -= kf[i];
      Kframe[i - 1][i] -= kf[i];
    }
  }

  // Coupled shear wall stiffness (strong + weak axis walls)
  const iwStrong = EFFECTIVE_STIFFNESS.wallEquivBarBending * ((wallT * wallLStrong ** 3) / 12);
  const awStrong = EFFECTIVE_STIFFNESS.wallEquivBarShear * (wallT * wallLStrong);
  const iwWeak = EFFECTIVE_STIFFNESS.wallOutOfPlaneBending * ((wallLWeak * wallT ** 3) / 12);

  const iwTotal = nWallsStrong * iwStrong + nWallsWeak * iwWeak;
  const awTotal = nWallsStrong * awStrong + nWallsWeak * (wallLWeak * wallT * 0.5);

  const hasWalls = nWallsStrong > 0;
  let Kwall: number[][] = Array.from({ length: N }, () => Array(N).fill(0));

  if (iwTotal > 1e-9) {
    const Fwall: number[][] = Array.from({ length: N }, (_, i) =>
      Array.from({ length: N }, (__, j) => {
        const hMin = Math.min(H[i], H[j]);
        const hMax = Math.max(H[i], H[j]);
        const bend = (hMin * hMin * hMax / 2 - hMin ** 3 / 6) / (Ec * iwTotal);
        const shear = (1.2 * hMin) / (Gc * Math.max(awTotal, 1e-6));
        return bend + shear;
      })
    );
    Kwall = invertMatrix(Fwall);
  }

  const Ktot: number[][] = Array.from({ length: N }, (_, i) =>
    Array.from({ length: N }, (__, j) => Kframe[i][j] + Kwall[i][j])
  );

  const eigen = solveModalEigen(Ktot, m);

  return {
    kf,
    Kframe,
    Kwall,
    Ktot,
    periods: eigen.periods,
    modeShapes: eigen.modeShapes,
    modalMassRatios: eigen.modalMassRatios,
    hasWalls,
  };
}

export function computeMassAndStiffness(input: BuildingInput): MassAndStiffnessResult {
  const conc = CONCRETE_GRADES[input.concreteGrade];
  const rebar = REBAR_GRADES[input.rebarGrade];
  const EcMPa = conc.ecMPa;
  const Ec = EcMPa * 1000; // kN/m^2
  const Gc = Ec / (2 * (1 + 0.2)); // kN/m^2
  const nLive = LIVE_LOAD_N[input.occupancy];

  const lx = input.baysX * input.bayLenX;
  const ly = input.baysY * input.bayLenY;
  const floorArea = lx * ly;
  const nCols = (input.baysX + 1) * (input.baysY + 1);

  const sys = STRUCTURAL_SYSTEMS[input.systemId];
  const activeWallsX = sys.hasWalls ? input.nWallsX : 0;
  const activeWallsY = sys.hasWalls ? input.nWallsY : 0;

  const h: number[] = [];
  const H: number[] = [];
  let cumH = 0;
  for (let i = 0; i < input.stories; i++) {
    const hi = i === 0 ? input.h1 : input.hTyp;
    h.push(hi);
    cumH += hi;
    H.push(cumH);
  }

  const totalBeamLen = (input.baysY + 1) * lx + (input.baysX + 1) * ly;
  const totalWallLenPlan = activeWallsX * input.wallLengthX + activeWallsY * input.wallLengthY;
  const beamNetLen = Math.max(0, totalBeamLen - totalWallLenPlan * 0.5);
  const perimeterAndPartitionLen = 2 * (lx + ly) + 0.35 * floorArea;

  const stories: StoryMass[] = [];
  for (let i = 0; i < input.stories; i++) {
    const hi = h[i];
    const isTop = i === input.stories - 1;
    const infillRatio = i === 0 ? input.groundInfillRatio : input.upperInfillRatio;

    const slabW = floorArea * input.slabThickness * RC_UNIT_WEIGHT;
    const beamW =
      beamNetLen * input.beamWidth * Math.max(0, input.beamDepth - input.slabThickness) * RC_UNIT_WEIGHT;
    const colW = nCols * input.colWidth * input.colDepth * hi * RC_UNIT_WEIGHT;
    const wallW =
      (activeWallsX * input.wallLengthX * input.wallThickness +
        activeWallsY * input.wallLengthY * input.wallThickness) *
      hi *
      RC_UNIT_WEIGHT;
    const superDeadW = floorArea * input.superDeadLoad;
    // Infill wall thickness ~ 0.15 m, height (hi - beamDepth)
    const infillW =
      infillRatio *
      (isTop ? 0.5 : 1.0) *
      perimeterAndPartitionLen *
      0.15 *
      Math.max(1.5, hi - input.beamDepth) *
      INFILL_UNIT_WEIGHT *
      0.45;
    const livePartW = floorArea * input.liveLoad * nLive;
    // TBDY 2018 §4.5.9.2: 30% of snow load at roof level
    const snowPartW = isTop ? 0.30 * floorArea * input.roofSnowLoad : 0;

    const wi = slabW + beamW + colW + wallW + superDeadW + infillW + livePartW + snowPartW;
    const mi = wi / GRAVITY;

    stories.push({
      story: i + 1,
      hi,
      Hi: H[i],
      slabW,
      beamW,
      colW,
      wallW,
      superDeadW,
      infillW,
      livePartW,
      snowPartW,
      wi,
      mi,
    });
  }

  const mVec = stories.map((s) => s.mi);
  const totalWeight = stories.reduce((acc, s) => acc + s.wi, 0);
  const totalMass = totalWeight / GRAVITY;

  // Rigid masonry infill strut contribution (approx 65,000 kN/m per 100% infill in each direction)
  const infillStiffX = stories.map((_, i) => {
    if (input.infillType !== 'rigid') return 0;
    const r = i === 0 ? input.groundInfillRatio : input.upperInfillRatio;
    return r * 65000 * (lx / 15);
  });
  const infillStiffY = stories.map((_, i) => {
    if (input.infillType !== 'rigid') return 0;
    const r = i === 0 ? input.groundInfillRatio : input.upperInfillRatio;
    return r * 65000 * (ly / 13.5);
  });

  const dirX = buildDirectionMechanics(
    input.stories,
    h,
    H,
    mVec,
    Ec,
    Gc,
    nCols,
    input.colWidth,
    input.colDepth,
    input.beamWidth,
    input.beamDepth,
    input.bayLenX,
    activeWallsX,
    input.wallThickness,
    input.wallLengthX,
    activeWallsY,
    input.wallLengthY,
    infillStiffX
  );

  const dirY = buildDirectionMechanics(
    input.stories,
    h,
    H,
    mVec,
    Ec,
    Gc,
    nCols,
    input.colDepth,
    input.colWidth,
    input.beamWidth,
    input.beamDepth,
    input.bayLenY,
    activeWallsY,
    input.wallThickness,
    input.wallLengthY,
    activeWallsX,
    input.wallLengthX,
    infillStiffY
  );

  return {
    Ec,
    EcMPa,
    Gc,
    fck: conc.fck,
    fcd: conc.fcd,
    fctd: conc.fctd,
    fyk: rebar.fyk,
    fyd: rebar.fyd,
    nLive,
    floorArea,
    stories,
    totalWeight,
    totalMass,
    dirX,
    dirY,
  };
}
