export interface TsEn206Evaluation {
  fck: number;
  requiredSets: number;
  mean: number;
  stdDev: number;
  minVal: number;
  criterion1Limit: number; // fck + 4
  criterion2Limit: number; // fck - 4
  criterion1Pass: boolean;
  criterion2Pass: boolean;
  accepted: boolean;
}

export function evaluateTsEn206Concrete(
  fckMPa: number,
  samplesMPa: number[],
  volumeM3: number
): TsEn206Evaluation {
  const requiredSets = Math.max(1, Math.ceil(volumeM3 / 50));
  const n = Math.max(samplesMPa.length, 1);
  const mean = samplesMPa.reduce((a, b) => a + b, 0) / n;
  const minVal = Math.min(...samplesMPa);
  const variance =
    n > 1 ? samplesMPa.reduce((acc, x) => acc + (x - mean) ** 2, 0) / (n - 1) : 0;
  const stdDev = Math.sqrt(variance);

  const criterion1Limit = fckMPa + 4.0;
  const criterion2Limit = fckMPa - 4.0;
  const criterion1Pass = mean >= criterion1Limit;
  const criterion2Pass = minVal >= criterion2Limit;

  return {
    fck: fckMPa,
    requiredSets,
    mean,
    stdDev,
    minVal,
    criterion1Limit,
    criterion2Limit,
    criterion1Pass,
    criterion2Pass,
    accepted: criterion1Pass && criterion2Pass,
  };
}

export interface PouringCuringEvaluation {
  evaporationRate: number; // kg/m^2/h
  plasticShrinkageRisk: 'low' | 'moderate' | 'high';
  coldWeather: boolean;
  hotWeather: boolean;
  curingDaysMin: number;
  stripSideFormDays: number;
  stripSlabSoffitDays: number;
  stripBeamPropsDays: number;
  stripCantileverDays: number;
  strengthCurve: { day: number; ratio: number }[];
}

export function evaluatePouringAndCuring(
  ambientTempC: number,
  windKmh: number,
  relHumidityPct: number,
  concreteTempC: number,
  cementClass: 'rapid' | 'normal'
): PouringCuringEvaluation {
  const r = Math.min(1, Math.max(0.05, relHumidityPct / 100));
  const evapRaw =
    5 *
    (Math.pow(concreteTempC + 18, 2.5) - r * Math.pow(ambientTempC + 18, 2.5)) *
    (windKmh + 4) *
    1e-6;
  const evaporationRate = Math.max(0, evapRaw);

  const plasticShrinkageRisk: 'low' | 'moderate' | 'high' =
    evaporationRate > 1.0 ? 'high' : evaporationRate > 0.5 ? 'moderate' : 'low';

  const coldWeather = ambientTempC < 5;
  const hotWeather = ambientTempC > 30;

  // Temperature & cement factor for stripping & curing (TS EN 13670)
  const tempMult = ambientTempC >= 20 ? 1.0 : ambientTempC >= 10 ? 1.35 : ambientTempC >= 5 ? 1.8 : 2.5;
  const cemMult = cementClass === 'rapid' ? 0.85 : 1.0;

  const curingDaysMin = Math.ceil((ambientTempC >= 15 ? 7 : 10) * cemMult * (coldWeather ? 1.4 : 1.0));
  const stripSideFormDays = Math.max(1, Math.round(1.5 * tempMult * cemMult));
  const stripSlabSoffitDays = Math.max(5, Math.round(7 * tempMult * cemMult));
  const stripBeamPropsDays = Math.max(10, Math.round(14 * tempMult * cemMult));
  const stripCantileverDays = Math.max(14, Math.round(21 * tempMult * cemMult));

  // Eurocode 2 / TS EN 1992 strength maturity beta_cc(t) adjusted by temperature
  const s = cementClass === 'rapid' ? 0.20 : 0.25;
  const tEffFactor = Math.max(0.45, Math.min(1.25, (ambientTempC + 10) / 30));
  const days = [1, 3, 7, 14, 21, 28];
  const strengthCurve = days.map((day) => {
    const tEq = day * tEffFactor;
    const ratio = Math.min(1.05, Math.exp(s * (1 - Math.sqrt(28 / Math.max(tEq, 0.3)))));
    return { day, ratio };
  });

  return {
    evaporationRate,
    plasticShrinkageRisk,
    coldWeather,
    hotWeather,
    curingDaysMin,
    stripSideFormDays,
    stripSlabSoffitDays,
    stripBeamPropsDays,
    stripCantileverDays,
    strengthCurve,
  };
}

export type ExposureClass = 'XC1' | 'XC3' | 'XC4' | 'XS1' | 'XS3';

export interface ExposureSpec {
  code: ExposureClass;
  nameTr: string;
  nameEn: string;
  minCoverMm: number;
  minGradeFck: number;
  kcFactor: number; // mm / sqrt(year)
}

export const EXPOSURE_SPECS: Record<ExposureClass, ExposureSpec> = {
  XC1: {
    code: 'XC1',
    nameTr: 'Kuru / Sürekli Islak İç Mekan',
    nameEn: 'Dry or Permanently Wet Interior',
    minCoverMm: 25,
    minGradeFck: 25,
    kcFactor: 3.2,
  },
  XC3: {
    code: 'XC3',
    nameTr: 'Orta Nemli / Yağmurdan Korunaklı Dış Ortam',
    nameEn: 'Moderate Humidity / Sheltered Exterior',
    minCoverMm: 30,
    minGradeFck: 25,
    kcFactor: 4.5,
  },
  XC4: {
    code: 'XC4',
    nameTr: 'Islak–Kuru Döngülü Dış Cephe & Bodrum',
    nameEn: 'Cyclic Wet–Dry Exterior & Basement',
    minCoverMm: 35,
    minGradeFck: 30,
    kcFactor: 5.0,
  },
  XS1: {
    code: 'XS1',
    nameTr: 'Deniz Havası / Kıyı Tuzlu Ortamı (örn. Tuzla/İzmir)',
    nameEn: 'Airborne Marine Salt (e.g. Tuzla/İzmir Coast)',
    minCoverMm: 40,
    minGradeFck: 30,
    kcFactor: 6.0,
  },
  XS3: {
    code: 'XS3',
    nameTr: 'Gelgit / Deniz Sıçrama Bölgesi',
    nameEn: 'Tidal / Splash Zone',
    minCoverMm: 50,
    minGradeFck: 35,
    kcFactor: 7.4,
  },
};

export interface DurabilityEvaluation {
  spec: ExposureSpec;
  coverOk: boolean;
  gradeOk: boolean;
  carbonationAt50YrMm: number;
  corrosionInitYear: number;
  profilePoints: { year: number; depthMm: number }[];
  status: 'pass' | 'warn' | 'fail';
}

export function evaluateDurabilityAndCorrosion(
  exposureClass: ExposureClass,
  coverMm: number,
  fckMPa: number
): DurabilityEvaluation {
  const spec = EXPOSURE_SPECS[exposureClass];
  const coverOk = coverMm >= spec.minCoverMm;
  const gradeOk = fckMPa >= spec.minGradeFck;

  // Higher concrete grade lowers permeability & carbonation rate
  const gradeMod = Math.pow(30 / Math.max(fckMPa, 20), 0.75);
  const kEff = spec.kcFactor * gradeMod;
  const carbonationAt50YrMm = kEff * Math.sqrt(50);
  const corrosionInitYear = Math.min(120, Math.pow(coverMm / Math.max(kEff, 0.5), 2));

  const years = [0, 10, 25, 50, 75];
  const profilePoints = years.map((year) => ({
    year,
    depthMm: kEff * Math.sqrt(year),
  }));

  const status: 'pass' | 'warn' | 'fail' =
    coverOk && gradeOk && corrosionInitYear >= 50
      ? 'pass'
      : corrosionInitYear >= 35
        ? 'warn'
        : 'fail';

  return {
    spec,
    coverOk,
    gradeOk,
    carbonationAt50YrMm,
    corrosionInitYear,
    profilePoints,
    status,
  };
}
