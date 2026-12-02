import type { BuildingUseClass } from './types';

export type KnowledgeLevel = 'limited' | 'comprehensive';

export interface Chapter15SamplingPlan {
  knowledgeLevel: KnowledgeLevel;
  knowledgeFactor: number; // Tablo 15.1: 0.75 or 1.00
  isLegal: boolean; // §15.2.2.1: limited only for BKS = 3
  minCoresGround: number;
  minCoresUpperPerStory: number;
  minCoresTotal: number;
  strippingPctColWall: number;
  scannerPctColWall: number;
  scannerPctBeam: number;
}

export function computeChapter15Sampling(
  totalFloorAreaM2: number,
  stories: number,
  bks: BuildingUseClass,
  knowledgeLevel: KnowledgeLevel,
  hasProjects: boolean
): Chapter15SamplingPlan {
  const isLegal = !(knowledgeLevel === 'limited' && bks !== 3);
  const knowledgeFactor = knowledgeLevel === 'limited' ? 0.75 : 1.0;

  if (knowledgeLevel === 'limited') {
    // §15.2.4.3: >= 3 cores per story
    return {
      knowledgeLevel,
      knowledgeFactor,
      isLegal,
      minCoresGround: 3,
      minCoresUpperPerStory: 3,
      minCoresTotal: 3 * stories,
      strippingPctColWall: hasProjects ? 5 : 5,
      scannerPctColWall: hasProjects ? 0 : 20,
      scannerPctBeam: hasProjects ? 0 : 10,
    };
  }

  // §15.2.5.3: ground >= 3, others >= 2, total >= 9, >= 1 per 400 m2
  const byStory = 3 + Math.max(0, stories - 1) * 2;
  const byArea = Math.ceil(totalFloorAreaM2 / 400);
  return {
    knowledgeLevel,
    knowledgeFactor,
    isLegal,
    minCoresGround: 3,
    minCoresUpperPerStory: 2,
    minCoresTotal: Math.max(9, byStory, byArea),
    strippingPctColWall: hasProjects ? 5 : 10,
    scannerPctColWall: hasProjects ? 20 : 30,
    scannerPctBeam: hasProjects ? 10 : 15,
  };
}

export interface CoreSampleStats {
  rawCount: number;
  usedSamples: number[];
  rejectedOutlier: number | null;
  mean: number;
  stdDev: number;
  meanMinusStd: number;
  eightyFivePctMean: number;
  fcmExisting: number;
  ruleAppliedTr: string;
  ruleAppliedEn: string;
}

// TBDY 2018 §15.2.4.3 & §15.2.5.3 exact core statistical rule
export function evaluateCoreSamples(samplesMPa: number[]): CoreSampleStats {
  const raw = samplesMPa.filter((v) => Number.isFinite(v) && v > 0);
  if (raw.length === 0) {
    return {
      rawCount: 0,
      usedSamples: [],
      rejectedOutlier: null,
      mean: 0,
      stdDev: 0,
      meanMinusStd: 0,
      eightyFivePctMean: 0,
      fcmExisting: 0,
      ruleAppliedTr: 'En az 3 adet karot numunesi girilmelidir.',
      ruleAppliedEn: 'At least 3 core samples are required.',
    };
  }

  if (raw.length <= 3) {
    const minVal = Math.min(...raw);
    const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
    return {
      rawCount: raw.length,
      usedSamples: raw,
      rejectedOutlier: null,
      mean,
      stdDev: 0,
      meanMinusStd: minVal,
      eightyFivePctMean: 0.85 * mean,
      fcmExisting: minVal,
      ruleAppliedTr: 'Örnek sayısı 3 ise istatistik yapılmaz; en düşük karot dayanımı esas alınır (§15.2.4.3).',
      ruleAppliedEn: 'When N=3, no statistical formula is applied; minimum core strength governs (§15.2.4.3).',
    };
  }

  // N > 3: Check if single minimum < 0.75 * mean of remaining samples
  let minIdx = 0;
  for (let i = 1; i < raw.length; i++) {
    if (raw[i] < raw[minIdx]) minIdx = i;
  }
  const minVal = raw[minIdx];
  const others = raw.filter((_, idx) => idx !== minIdx);
  const avgOthers = others.reduce((a, b) => a + b, 0) / others.length;

  let usedSamples = raw;
  let rejectedOutlier: number | null = null;
  if (minVal < 0.75 * avgOthers) {
    rejectedOutlier = minVal;
    usedSamples = others;
  }

  const n = usedSamples.length;
  const mean = usedSamples.reduce((a, b) => a + b, 0) / n;
  const variance = n > 1 ? usedSamples.reduce((acc, x) => acc + (x - mean) ** 2, 0) / (n - 1) : 0;
  const stdDev = Math.sqrt(variance);
  const meanMinusStd = mean - stdDev;
  const eightyFivePctMean = 0.85 * mean;
  const fcmExisting = Math.max(meanMinusStd, eightyFivePctMean);

  return {
    rawCount: raw.length,
    usedSamples,
    rejectedOutlier,
    mean,
    stdDev,
    meanMinusStd,
    eightyFivePctMean,
    fcmExisting,
    ruleAppliedTr:
      rejectedOutlier !== null
        ? `En düşük değer (${rejectedOutlier.toFixed(1)} MPa) diğerlerinin ortalamasının %75'inden düşük olduğu için sapan numune olarak elendi; max(ort−σ, 0.85·ort) uygulandı.`
        : 'Sapan numune yok; max(ort−σ, 0.85·ort) uygulandı (§15.2.5.3).',
    ruleAppliedEn:
      rejectedOutlier !== null
        ? `Lowest core (${rejectedOutlier.toFixed(1)} MPa) < 75% of remaining mean and was excluded as outlier; max(mean−σ, 0.85·mean) applied.`
        : 'No statistical outlier; max(mean−σ, 0.85·mean) applied (§15.2.5.3).',
  };
}

export type BuildingPerfLevel15 = 'SH' | 'KH' | 'GÖ' | 'GÖÇME';

export interface DamageEvalInput {
  beamSignifPct: number; // Belirgin Hasar %
  beamAdvPct: number; // İleri Hasar %
  beamCollapsePct: number; // Göçme Bölgesi %
  vertAdvShearPct: number; // İleri Hasarlı düşey eleman kesme payı %
  vertTopBotSignifShearPct: number; // Alt+Üst Belirgin Hasar düşey eleman kesme payı %
  brittleCount: number; // Gevrek hasarlı eleman sayısı
  isTopStory: boolean;
}

export interface DamageEvalResult {
  level: BuildingPerfLevel15;
  fieldGradeTr: string;
  fieldGradeEn: string;
  actionTr: string;
  actionEn: string;
  colorToken: 'pass' | 'warn' | 'fail';
}

export function evaluateBuildingDamagePerformance(p: DamageEvalInput): DamageEvalResult {
  const vertAdvLim = p.isTopStory ? 40 : 20;

  if (
    p.brittleCount === 0 &&
    p.beamCollapsePct === 0 &&
    p.beamAdvPct === 0 &&
    p.vertAdvShearPct === 0 &&
    p.beamSignifPct <= 20
  ) {
    return {
      level: 'SH',
      fieldGradeTr: 'Az Hasarlı / Sınırlı Hasar (SH — §15.8.3)',
      fieldGradeEn: 'Lightly Damaged / Limited Damage (SH — §15.8.3)',
      actionTr: 'Taşıyıcı sistem güvenli; kılcal sıva/dolgu çatlakları onarılarak kullanılabilir.',
      actionEn: 'Structural system is safe; repair non-structural plaster/infill cracks and occupy.',
      colorToken: 'pass',
    };
  }

  if (
    p.brittleCount === 0 &&
    p.beamCollapsePct === 0 &&
    p.beamAdvPct <= 35 &&
    p.vertAdvShearPct < vertAdvLim &&
    p.vertTopBotSignifShearPct <= 30
  ) {
    return {
      level: 'KH',
      fieldGradeTr: 'Orta Hasarlı / Kontrollü Hasar (KH — §15.8.4)',
      fieldGradeEn: 'Moderately Damaged / Controlled Damage (KH — §15.8.4)',
      actionTr: 'Can güvenliği sağlandı; proje bazlı onarım ve güçlendirme yapılana kadar kısmi/kontrollü kullanım.',
      actionEn: 'Life safety met; perform engineered repair/retrofitting before full occupancy.',
      colorToken: 'warn',
    };
  }

  if (
    p.brittleCount === 0 &&
    p.beamCollapsePct <= 20 &&
    p.vertTopBotSignifShearPct <= 30
  ) {
    return {
      level: 'GÖ',
      fieldGradeTr: 'Ağır Hasarlı / Göçmenin Önlenmesi (GÖ — §15.8.5)',
      fieldGradeEn: 'Severely Damaged / Collapse Prevention (GÖ — §15.8.5)',
      actionTr: 'Kullanımı can güvenliği bakımından sakıncalıdır (§15.8.5c). Derhal tahliye edilmelidir.',
      actionEn: 'Unsafe for occupancy (§15.8.5c). Evacuate immediately; heavy retrofit or demolition.',
      colorToken: 'fail',
    };
  }

  return {
    level: 'GÖÇME',
    fieldGradeTr:
      p.brittleCount > 0
        ? 'Göçme Durumu (Gevrek Kesme Hasarı Tespit Edildi — §15.8.6)'
        : 'Göçme Durumu (Acil Yıkılacak / Ağır Göçme Riski — §15.8.6)',
    fieldGradeEn:
      p.brittleCount > 0
        ? 'Collapse State (Brittle Shear Failure Detected — §15.8.6)'
        : 'Collapse State (Immediate Demolition Risk — §15.8.6)',
    actionTr: 'Bina derhal boşaltılmalı ve güvenlik çemberine alınmalıdır; acil yıkım veya kapsamlı müdahale gerekir.',
    actionEn: 'Evacuate and cordon off immediately; emergency demolition or major intervention required.',
    colorToken: 'fail',
  };
}
