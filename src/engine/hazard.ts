import { F1_BREAKPOINTS, F1_TABLE, FS_BREAKPOINTS, FS_TABLE, GRAVITY } from './constants';
import type {
  HazardStepResult,
  HazardValues,
  LocationPreset,
  SiteFactorInterpolation,
  SoilClass,
  SpectrumParams,
} from './types';

export function interpolateSiteFactor(
  table: Record<Exclude<SoilClass, 'ZF'>, readonly number[]>,
  breakpoints: readonly number[],
  soilClass: SoilClass,
  sVal: number
): SiteFactorInterpolation {
  if (soilClass === 'ZF') {
    return {
      value: 1.0,
      lowerKey: breakpoints[0],
      upperKey: breakpoints[breakpoints.length - 1],
      lowerVal: 1.0,
      upperVal: 1.0,
      tRatio: 0,
      isClamped: true,
      requiresSiteSpecific: true,
    };
  }

  const row = table[soilClass];
  const n = breakpoints.length;

  if (sVal <= breakpoints[0]) {
    return {
      value: row[0],
      lowerKey: breakpoints[0],
      upperKey: breakpoints[0],
      lowerVal: row[0],
      upperVal: row[0],
      tRatio: 0,
      isClamped: true,
      requiresSiteSpecific: false,
    };
  }
  if (sVal >= breakpoints[n - 1]) {
    return {
      value: row[n - 1],
      lowerKey: breakpoints[n - 1],
      upperKey: breakpoints[n - 1],
      lowerVal: row[n - 1],
      upperVal: row[n - 1],
      tRatio: 1,
      isClamped: true,
      requiresSiteSpecific: false,
    };
  }

  for (let i = 0; i < n - 1; i++) {
    const x0 = breakpoints[i];
    const x1 = breakpoints[i + 1];
    if (sVal >= x0 && sVal <= x1) {
      const tRatio = (sVal - x0) / (x1 - x0);
      const value = row[i] + tRatio * (row[i + 1] - row[i]);
      return {
        value,
        lowerKey: x0,
        upperKey: x1,
        lowerVal: row[i],
        upperVal: row[i + 1],
        tRatio,
        isClamped: false,
        requiresSiteSpecific: false,
      };
    }
  }

  return {
    value: row[0],
    lowerKey: breakpoints[0],
    upperKey: breakpoints[0],
    lowerVal: row[0],
    upperVal: row[0],
    tRatio: 0,
    isClamped: true,
    requiresSiteSpecific: false,
  };
}

// TBDY 2018 Eq. (2.1), (2.3), (2.6)
export function computeSpectrumParams(
  hazard: HazardValues,
  soilClass: SoilClass
): SpectrumParams {
  const fs = interpolateSiteFactor(FS_TABLE, FS_BREAKPOINTS, soilClass, hazard.ss);
  const f1 = interpolateSiteFactor(F1_TABLE, F1_BREAKPOINTS, soilClass, hazard.s1);

  const sds = hazard.ss * fs.value;
  const sd1 = hazard.s1 * f1.value;
  const tb = sds > 0 ? sd1 / sds : 0.4;
  const ta = 0.2 * tb;
  const tl = 6.0;

  return {
    ss: hazard.ss,
    s1: hazard.s1,
    fs,
    f1,
    sds,
    sd1,
    ta,
    tb,
    tl,
    tad: ta / 3,
    tbd: tb / 3,
    tld: tl / 2,
  };
}

// TBDY 2018 Eq. (2.2) — Horizontal Elastic Design Acceleration Spectrum Sae(T) [g]
export function evalSae(T: number, p: SpectrumParams): number {
  const t = Math.max(0, T);
  if (t < p.ta) {
    return (0.4 + 0.6 * (t / p.ta)) * p.sds;
  }
  if (t <= p.tb) {
    return p.sds;
  }
  if (t <= p.tl) {
    return p.sd1 / t;
  }
  return (p.sd1 * p.tl) / (t * t);
}

// TBDY 2018 Eq. (2.4) — Horizontal Elastic Displacement Spectrum Sde(T) [m]
export function evalSde(T: number, p: SpectrumParams): number {
  return ((T * T) / (4 * Math.PI * Math.PI)) * GRAVITY * evalSae(T, p);
}

// TBDY 2018 Eq. (2.5) — Vertical Elastic Design Acceleration Spectrum SaeD(T) [g]
export function evalSaeD(T: number, p: SpectrumParams): number {
  const t = Math.max(0, T);
  if (t < p.tad) {
    return (0.32 + 0.48 * (t / p.tad)) * p.sds;
  }
  if (t <= p.tbd) {
    return 0.8 * p.sds;
  }
  if (t <= p.tld) {
    return 0.8 * p.sds * (p.tbd / t);
  }
  return 0.8 * p.sds * (p.tbd / p.tld);
}

// TBDY 2018 Eq. (4.1) / (4A.6) — Seismic Load Reduction Factor Ra(T)
export function evalRa(T: number, R: number, D: number, I: number, tb: number): number {
  const rOverI = R / I;
  if (T > tb) {
    return rOverI;
  }
  return D + (rOverI - D) * (T / tb);
}

// TBDY 2018 Eq. (4.8) — Reduced Design Spectral Acceleration SaR(T) [g]
export function evalSaR(T: number, p: SpectrumParams, R: number, D: number, I: number): number {
  const ra = evalRa(T, R, D, I, p.tb);
  return evalSae(T, p) / Math.max(ra, 1e-6);
}

export function computeHazardStep(
  location: LocationPreset,
  soilClass: SoilClass,
  customDD2?: HazardValues,
  customDD3?: HazardValues
): HazardStepResult {
  return {
    dd1: computeSpectrumParams(location.dd1, soilClass),
    dd2: computeSpectrumParams(customDD2 ?? location.dd2, soilClass),
    dd3: computeSpectrumParams(customDD3 ?? location.dd3, soilClass),
    dd4: computeSpectrumParams(location.dd4, soilClass),
  };
}
