export type SoilClass = 'ZA' | 'ZB' | 'ZC' | 'ZD' | 'ZE' | 'ZF';
export type BuildingUseClass = 1 | 2 | 3;
export type DTSClass = '1' | '1a' | '2' | '2a' | '3' | '3a' | '4' | '4a';
export type StructuralSystemId = 'A11' | 'A13' | 'A15' | 'A22' | 'A31' | 'A33';
export type ConcreteGrade = 'C20' | 'C25' | 'C30' | 'C35' | 'C40' | 'C45' | 'C50';
export type RebarGrade = 'B420C' | 'B500C';
export type OccupancyType = 'residential' | 'school_mall' | 'warehouse';
export type InfillType = 'rigid' | 'flexible_joint';
export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface HazardValues {
  ss: number;
  s1: number;
}

export interface LocationPreset {
  id: string;
  name: string;
  city: string;
  district: string;
  lat: number;
  lon: number;
  defaultSoil: SoilClass;
  noteEn: string;
  noteTr: string;
  dd1: HazardValues;
  dd2: HazardValues;
  dd3: HazardValues;
  dd4: HazardValues;
}

export interface BuildingInput {
  locationId: string;
  soilClass: SoilClass;
  customDD2?: HazardValues;
  customDD3?: HazardValues;

  // Occupancy & Classification
  bks: BuildingUseClass;
  occupancy: OccupancyType;

  // Geometry
  stories: number;
  h1: number; // ground floor height [m]
  hTyp: number; // typical upper story height [m]
  baysX: number;
  baysY: number;
  bayLenX: number; // [m]
  bayLenY: number; // [m]

  // Structural System
  systemId: StructuralSystemId;
  concreteGrade: ConcreteGrade;
  rebarGrade: RebarGrade;

  // Member Sizes
  colWidth: number; // [m]
  colDepth: number; // [m]
  beamWidth: number; // [m]
  beamDepth: number; // [m]
  slabThickness: number; // [m]
  wallThickness: number; // [m]
  wallLengthX: number; // [m]
  wallLengthY: number; // [m]
  nWallsX: number;
  nWallsY: number;

  // Loads [kN/m^2]
  superDeadLoad: number;
  liveLoad: number;
  roofSnowLoad: number;

  // Irregularity & Drift parameters
  infillType: InfillType;
  groundInfillRatio: number; // 0.0 to 1.0
  upperInfillRatio: number; // 0.0 to 1.0
  wallAsymmetryRatio: number; // 0.0 (symmetric) to 0.65 (asymmetric)
  slabOpeningRatio: number; // Ab / A (0 to 0.5)
  planProjectionRatio: number; // a / L (0 to 0.4)
  hasVerticalDiscontinuityB3: boolean;
  adjacentFloorsAligned: boolean; // for §4.9.3

  // Chapter 7 Editable Member Detailing Parameters
  colLongBarDia: number; // mm
  colLongBarCount: number;
  colStirrupDia: number; // mm
  colStirrupSpacing: number; // mm
  colStirrupLegs: number;

  beamTopBarDia: number; // mm
  beamTopBarCount: number;
  beamBotBarDia: number; // mm
  beamBotBarCount: number;
  beamStirrupDia: number; // mm
  beamStirrupSpacing: number; // mm

  jointIsConfined: boolean;

  wallEndBarDia: number; // mm
  wallEndBarCount: number; // per end zone
  wallWebBarDia: number; // mm
  wallWebSpacing: number; // mm

  // Chapter 16 Foundation & Geotechnical Parameters
  matExtension: number; // [m]
  matThickness: number; // [m]
  soilBearingCharQk: number; // [kPa], 0 = auto from soilClass
  groundwaterDepth: number; // [m]
  sptN160: number; // corrected SPT blow count
}

export interface SiteFactorInterpolation {
  value: number;
  lowerKey: number;
  upperKey: number;
  lowerVal: number;
  upperVal: number;
  tRatio: number;
  isClamped: boolean;
  requiresSiteSpecific: boolean;
}

export interface SpectrumParams {
  ss: number;
  s1: number;
  fs: SiteFactorInterpolation;
  f1: SiteFactorInterpolation;
  sds: number;
  sd1: number;
  ta: number;
  tb: number;
  tl: number;
  tad: number;
  tbd: number;
  tld: number;
}

export interface HazardStepResult {
  dd1: SpectrumParams;
  dd2: SpectrumParams;
  dd3: SpectrumParams;
  dd4: SpectrumParams;
}

export interface ComplianceCheck {
  id: string;
  step: number;
  clause: string;
  clauseTr?: string;
  titleEn: string;
  titleTr: string;
  actual: string;
  actualTr?: string;
  limit: string;
  limitTr?: string;
  status: CheckStatus;
}

export interface ClassificationResult {
  bks: BuildingUseClass;
  I: number;
  dts: DTSClass;
  hn: number;
  bys: number;
  performanceLevel: string;
  performanceLevelTr: string;
  designApproach: string;
  designApproachTr: string;
  advancedPerformanceRequired: boolean;
  highRiseChapter13: boolean;
  system: {
    id: StructuralSystemId;
    R: number;
    D: number;
    minBys: number;
    ductility: 'high' | 'mixed' | 'limited';
    hasWalls: boolean;
    wallOnly: boolean;
  };
  checks: ComplianceCheck[];
}

export interface StoryMass {
  story: number;
  hi: number; // [m]
  Hi: number; // [m]
  slabW: number;
  beamW: number;
  colW: number;
  wallW: number;
  superDeadW: number;
  infillW: number;
  livePartW: number;
  snowPartW: number;
  wi: number; // total seismic weight [kN]
  mi: number; // mass [t]
}

export interface DirectionMechanics {
  kf: number[]; // frame story stiffness [kN/m]
  Kframe: number[][];
  Kwall: number[][];
  Ktot: number[][];
  periods: number[]; // mode 1, 2, 3 [s]
  modeShapes: number[][]; // normalized modes [mode][story]
  modalMassRatios: number[]; // effective mass / total mass
  hasWalls: boolean;
}

export interface MassAndStiffnessResult {
  Ec: number; // kN/m^2
  EcMPa: number;
  Gc: number; // kN/m^2
  fck: number;
  fcd: number;
  fctd: number;
  fyk: number;
  fyd: number;
  nLive: number;
  floorArea: number;
  stories: StoryMass[];
  totalWeight: number; // kN
  totalMass: number; // t
  dirX: DirectionMechanics;
  dirY: DirectionMechanics;
}

export interface StoryForceRow {
  story: number;
  hi: number;
  Hi: number;
  mi: number;
  df: number; // fictitious displacement [m]
  Fi: number; // equivalent seismic load [kN]
  Vi: number; // story shear [kN]
  Mi: number; // overturning moment [kN-m]
  uAvg: number; // displacement [m]
  uWallShare: number; // wall shear at story [kN]
  uFrameShare: number; // frame shear at story [kN]
}

export interface DirectionSeismicResult {
  tpRayleigh: number;
  tpEmpirical: number;
  ct: number;
  atEquiv: number;
  tpLimit: number;
  tpBaseShear: number;
  isPeriodCapped: boolean;
  rNominal: number;
  rEffective: number;
  rPenaltyNote: string | null;
  rPenaltyNoteTr: string | null;
  raBaseShear: number;
  saeBaseShear: number;
  saRBaseShear: number;
  vteCalc: number;
  vteMin: number;
  vte: number;
  minBaseShearControls: boolean;
  deltaFNE: number;
  m0: number;
  mDevTotal: number;
  wallOverturningRatio: number;
  maxSingleWallRatio: number;
  minEdgeAxisWallRatio: number;
  modalSrssVte: number;
  storyRows: StoryForceRow[];
}

export interface IrregularityStoryRow {
  story: number;
  etaB_X: number; // A1 torsion X
  etaB_Y: number; // A1 torsion Y
  dbi_X: number;
  dbi_Y: number;
  aeX: number; // effective shear area X [m^2]
  aeY: number; // effective shear area Y [m^2]
  etaC_X: number; // B1 weak story X
  etaC_Y: number; // B1 weak story Y
  etaK_X: number; // B2 soft story X
  etaK_Y: number; // B2 soft story Y
}

export interface IrregularityResult {
  rows: IrregularityStoryRow[];
  maxEtaB: number;
  hasA1: boolean;
  a1RequiresModal: boolean;
  hasA2: boolean;
  hasA3: boolean;
  minEtaC: number;
  hasB1: boolean;
  b1HardFail: boolean;
  maxEtaK: number;
  hasB2: boolean;
  hasB3: boolean;
  cmX: number;
  cmY: number;
  crX: number;
  crY: number;
  eccX: number;
  eccY: number;
  equivMethodAllowed: boolean;
  checks: ComplianceCheck[];
}

export interface DriftStoryRow {
  story: number;
  hi: number;
  deltaReducedX: number; // m
  deltaReducedY: number; // m
  deltaEffX: number; // m
  deltaEffY: number; // m
  driftRatioX: number; // lambda * delta_eff / h
  driftRatioY: number;
  thetaII_X: number;
  thetaII_Y: number;
}

export interface DriftAndPDeltaResult {
  lambdaX: number;
  lambdaY: number;
  kappa: number;
  driftLimit: number;
  maxDriftX: number;
  maxDriftY: number;
  thetaLimit: number;
  maxThetaX: number;
  maxThetaY: number;
  betaII_X: number;
  betaII_Y: number;
  seismicJointAlpha: number;
  seismicJointMinCodeMm: number;
  seismicJointDispMm: number;
  seismicJointRequiredMm: number;
  rows: DriftStoryRow[];
  checks: ComplianceCheck[];
}

export interface RcDetailingResult {
  column: {
    b: number;
    h: number;
    ln: number;
    ndm: number;
    ndMin: number;
    vd: number;
    axialRatio: number;
    rho: number;
    asLong: number;
    lc: number;
    scMax: number;
    ashProvided: number;
    ashRequired: number;
    mra: number;
    mrTop: number;
    mriBeam: number;
    mrjBeam: number;
    scwbRatio: number;
    ve: number;
    vr: number;
    vMax: number;
    checks: ComplianceCheck[];
  };
  beam: {
    bw: number;
    h: number;
    d: number;
    ln: number;
    rhoTop: number;
    rhoBot: number;
    rhoMin: number;
    botTopRatio: number;
    confinementLen: number;
    sMax: number;
    mri: number;
    mrj: number;
    mpi: number;
    mpj: number;
    vdy: number;
    ve: number;
    vr: number;
    vMax: number;
    vcZeroApplies: boolean;
    checks: ComplianceCheck[];
  };
  joint: {
    isConfined: boolean;
    bj: number;
    hCol: number;
    as1: number;
    as2: number;
    vCol: number;
    ve: number;
    vLimit: number;
    limitFactor: number;
    requiredStirrupRatio: number;
    maxStirrupSpacing: number;
    checks: ComplianceCheck[];
  };
  wall: {
    bw: number;
    lw: number;
    hw: number;
    ndm: number;
    axialRatio: number;
    aspectRatio: number;
    hcr: number;
    luCrit: number;
    luUpper: number;
    rhoEndCrit: number;
    rhoWebH: number;
    rhoWebV: number;
    ve: number;
    vr: number;
    vMax: number;
    vFrictionLimit: number;
    checks: ComplianceCheck[];
  };
}

export interface FoundationResult {
  bf: number; // [m]
  lf: number; // [m]
  af: number; // [m^2]
  hf: number; // [m]
  wMat: number; // [kN]
  nfTotal: number; // [kN]
  mfTotal: number; // [kNm]
  eccentricity: number; // [m]
  hasUplift: boolean;
  qMax: number; // [kPa]
  qMin: number; // [kPa]
  qkChar: number; // [kPa]
  qtDesign: number; // [kPa]
  vteBase: number; // [kN]
  rthFriction: number; // [kN]
  rptPassive: number; // [kN]
  slidingCapacity: number; // [kN]
  liquefactionRequired: boolean;
  liquefactionFS: number;
  vpdPunch: number; // [kN]
  vprPunch: number; // [kN]
  upPunch: number; // [m]
  checks: ComplianceCheck[];
}

export interface TbdyCalculationResult {
  input: BuildingInput;
  location: LocationPreset;
  hazard: HazardStepResult;
  classification: ClassificationResult;
  massStiffness: MassAndStiffnessResult;
  seismicX: DirectionSeismicResult;
  seismicY: DirectionSeismicResult;
  irregularities: IrregularityResult;
  driftPDelta: DriftAndPDeltaResult;
  rcDetailing: RcDetailingResult;
  foundation: FoundationResult;
  allChecks: ComplianceCheck[];
  stepStatuses: Record<number, CheckStatus>;
}
