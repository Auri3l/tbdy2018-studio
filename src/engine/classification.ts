import { BKS_INFO, STRUCTURAL_SYSTEMS } from './constants';
import type {
  BuildingInput,
  BuildingUseClass,
  ClassificationResult,
  ComplianceCheck,
  DTSClass,
} from './types';

// TBDY 2018 Tablo 3.2 — Deprem Tasarım Sınıfları (DTS)
export function determineDTS(sdsDD2: number, bks: BuildingUseClass): DTSClass {
  const isCritical = bks === 1;
  if (sdsDD2 < 0.33) return isCritical ? '4a' : '4';
  if (sdsDD2 < 0.50) return isCritical ? '3a' : '3';
  if (sdsDD2 < 0.75) return isCritical ? '2a' : '2';
  return isCritical ? '1a' : '1';
}

// TBDY 2018 Tablo 3.3 — Bina Yükseklik Sınıfları (BYS)
export function determineBYS(hn: number, dts: DTSClass): number {
  if (dts === '1' || dts === '1a' || dts === '2' || dts === '2a') {
    if (hn > 70) return 1;
    if (hn > 56) return 2;
    if (hn > 42) return 3;
    if (hn > 28) return 4;
    if (hn > 17.5) return 5;
    if (hn > 10.5) return 6;
    if (hn > 7) return 7;
    return 8;
  }
  if (dts === '3' || dts === '3a') {
    if (hn > 91) return 1;
    if (hn > 70) return 2;
    if (hn > 56) return 3;
    if (hn > 42) return 4;
    if (hn > 28) return 5;
    if (hn > 17.5) return 6;
    if (hn > 10.5) return 7;
    return 8;
  }
  // DTS 4, 4a
  if (hn > 105) return 1;
  if (hn > 91) return 2;
  if (hn > 56) return 3;
  if (hn > 42) return 4;
  if (hn > 28) return 5;
  if (hn > 17.5) return 6;
  if (hn > 10.5) return 7;
  return 8;
}

export function computeClassification(
  input: BuildingInput,
  sdsDD2: number
): ClassificationResult {
  const bksInfo = BKS_INFO[input.bks];
  const I = bksInfo.I;
  const dts = determineDTS(sdsDD2, input.bks);
  const hn = input.h1 + Math.max(0, input.stories - 1) * input.hTyp;
  const bys = determineBYS(hn, dts);
  const sys = STRUCTURAL_SYSTEMS[input.systemId];

  const is1a2a = dts === '1a' || dts === '2a';
  const highRiseChapter13 = bys === 1;
  const advancedPerformanceRequired = is1a2a && (bys === 2 || bys === 3);

  const performanceLevel = highRiseChapter13
    ? 'DD-4 (KK) + DD-2 (KH) + DD-1 (GÖ/KH)'
    : advancedPerformanceRequired
      ? 'DD-3 (SH) + DD-2 (KH) + DD-1 (KH)'
      : 'DD-2 → KH (Controlled Damage)';

  const performanceLevelTr = highRiseChapter13
    ? 'DD-4 (KK) + DD-2 (KH) + DD-1 (GÖ/KH)'
    : advancedPerformanceRequired
      ? 'DD-3 (SH) + DD-2 (KH) + DD-1 (KH)'
      : 'DD-2 → KH (Kontrollü Hasar)';

  const designApproach = highRiseChapter13
    ? 'Chapter 13: DGT Prelim + ŞGDT Nonlinear'
    : advancedPerformanceRequired
      ? 'Advanced: DGT (I=1.5) + ŞGDT Verification'
      : 'DGT (Strength-Based Design, Chapter 4)';

  const designApproachTr = highRiseChapter13
    ? 'Bölüm 13: DGT Ön Tasarım + ŞGDT Doğrusal Olmayan'
    : advancedPerformanceRequired
      ? 'İleri Performans: DGT (I=1.5) + ŞGDT'
      : 'DGT (Dayanıma Göre Tasarım, Bölüm 4)';

  const ductTr =
    sys.ductility === 'high' ? 'Yüksek' : sys.ductility === 'mixed' ? 'Karma' : 'Sınırlı';

  const checks: ComplianceCheck[] = [];

  // 1. Concrete grade >= C25 (§7.2.5.1)
  const fckVal = parseInt(input.concreteGrade.slice(1), 10);
  checks.push({
    id: 'mat-concrete',
    step: 3,
    clause: '§7.2.5.1',
    titleEn: 'Minimum Concrete Grade ≥ C25',
    titleTr: 'Minimum Beton Sınıfı ≥ C25',
    actual: input.concreteGrade,
    limit: '≥ C25',
    status: fckVal >= 25 ? 'pass' : 'fail',
  });

  // 2. BYS >= minBys (Tablo 4.1)
  checks.push({
    id: 'sys-bys',
    step: 3,
    clause: 'Tablo 4.1',
    titleEn: `Building Height Class Limit (${sys.id})`,
    titleTr: `İzin Verilen Bina Yükseklik Sınıfı (${sys.id})`,
    actual: `BYS = ${bys} (H_N = ${hn.toFixed(1)} m)`,
    limit: `BYS ≥ ${sys.minBys}`,
    status: bys >= sys.minBys ? 'pass' : 'fail',
  });

  // 3. §4.3.4.1a: Limited ductility prohibited in DTS=1a,2a,3a,4a
  const isDtsA = dts.endsWith('a');
  const limitedProhibitedByDtsA = sys.ductility === 'limited' && isDtsA;
  checks.push({
    id: 'sys-4341a',
    step: 3,
    clause: '§4.3.4.1(a)',
    titleEn: 'Limited Ductility Restriction in DTS 1a–4a',
    titleTr: 'DTS 1a–4a’da Sınırlı Süneklik Kısıtı',
    actual: `${sys.id} (${sys.ductility}) in DTS ${dts}`,
    actualTr: `${sys.id} (${ductTr}), DTS ${dts}`,
    limit: isDtsA ? 'High or Mixed only' : 'Permitted',
    limitTr: isDtsA ? 'Yalnızca Yüksek veya Karma' : 'İzin Verilir',
    status: limitedProhibitedByDtsA ? 'fail' : 'pass',
  });

  // 4. §4.3.4.1b: Mixed ductility prohibited when BYS <= 6 in DTS=1a,2a
  const mixedProhibited = sys.ductility === 'mixed' && is1a2a && bys <= 6;
  checks.push({
    id: 'sys-4341b',
    step: 3,
    clause: '§4.3.4.1(b)',
    titleEn: 'Mixed Ductility Restriction (BYS ≤ 6 in DTS 1a, 2a)',
    titleTr: 'Karma Süneklik Kısıtı (DTS 1a, 2a ve BYS ≤ 6)',
    actual: `${sys.id}, BYS=${bys}, DTS=${dts}`,
    limit: sys.ductility === 'mixed' && is1a2a ? 'BYS ≥ 7' : 'OK',
    limitTr: sys.ductility === 'mixed' && is1a2a ? 'BYS ≥ 7' : 'Uygun',
    status: mixedProhibited ? 'fail' : 'pass',
  });

  // 5. §4.3.4.3: A31 only allowed in DTS=3 or DTS=4
  const a31Illegal = sys.id === 'A31' && dts !== '3' && dts !== '4';
  checks.push({
    id: 'sys-4343',
    step: 3,
    clause: '§4.3.4.3',
    titleEn: 'A31 Limited Frame Permitted DTS',
    titleTr: 'A31 Sınırlı Çerçeve İzin Verilen DTS',
    actual: `${sys.id} in DTS ${dts}`,
    actualTr: `${sys.id}, DTS ${dts}`,
    limit: sys.id === 'A31' ? 'DTS = 3 or 4 only' : 'N/A',
    limitTr: sys.id === 'A31' ? 'Yalnızca DTS = 3 veya 4' : '—',
    status: a31Illegal ? 'fail' : 'pass',
  });

  // 6. ZF Soil Site-Specific Warning
  if (input.soilClass === 'ZF') {
    checks.push({
      id: 'soil-zf',
      step: 1,
      clause: '§2.3.3.2 / §16.5',
      titleEn: 'ZF Soil Site-Specific Dynamic Analysis',
      titleTr: 'ZF Zemin Sahaya Özel Davranış Analizi',
      actual: 'ZF Selected',
      actualTr: 'ZF Seçildi',
      limit: 'Site-specific (§16.5)',
      limitTr: 'Sahaya özel (§16.5)',
      status: 'warn',
    });
  }

  return {
    bks: input.bks,
    I,
    dts,
    hn,
    bys,
    performanceLevel,
    performanceLevelTr,
    designApproach,
    designApproachTr,
    advancedPerformanceRequired,
    highRiseChapter13,
    system: {
      id: sys.id,
      R: sys.R,
      D: sys.D,
      minBys: sys.minBys,
      ductility: sys.ductility,
      hasWalls: sys.hasWalls,
      wallOnly: sys.wallOnly,
    },
    checks,
  };
}
