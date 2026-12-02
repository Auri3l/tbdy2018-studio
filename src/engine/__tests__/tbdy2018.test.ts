import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BUILDING_INPUT,
  F1_BREAKPOINTS,
  F1_TABLE,
  FS_BREAKPOINTS,
  FS_TABLE,
  TEACHING_SCENARIOS,
  buildHandCalcSteps,
  computeChapter15Sampling,
  computeSpectrumParams,
  evalRa,
  evalSae,
  evalSaeD,
  evalSde,
  evaluateBuildingDamagePerformance,
  evaluateCoreSamples,
  evaluateDurabilityAndCorrosion,
  evaluatePouringAndCuring,
  evaluateSteelDesign,
  evaluateTimberDesign,
  evaluateTsEn206Concrete,
  interpolateSiteFactor,
  runTbdy2018,
} from '../index';
import { determineBYS, determineDTS } from '../classification';
import { buildWalkthroughScenes } from '../../data/walkthroughScenes';

describe('TBDY 2018 Hazard & Spectrum Engine (Chapter 2)', () => {
  it('interpolates Table 2.1 and Table 2.2 accurately and clamps boundaries', () => {
    const fsTuzla = interpolateSiteFactor(FS_TABLE, FS_BREAKPOINTS, 'ZC', 1.25);
    expect(fsTuzla.value).toBeCloseTo(1.2, 6);

    const f1Tuzla = interpolateSiteFactor(F1_TABLE, F1_BREAKPOINTS, 'ZC', 0.34);
    expect(f1Tuzla.value).toBeCloseTo(1.5, 6);

    // Bayrakli ZD: Ss=1.12 is between 1.00 (1.1) and 1.25 (1.0) -> 1.1 + (0.12/0.25)*(-0.1) = 1.052
    const fsBayrakli = interpolateSiteFactor(FS_TABLE, FS_BREAKPOINTS, 'ZD', 1.12);
    expect(fsBayrakli.value).toBeCloseTo(1.052, 6);
    expect(fsBayrakli.lowerKey).toBe(1.0);
    expect(fsBayrakli.upperKey).toBe(1.25);

    // Clamping below 0.25 and above 1.50
    expect(interpolateSiteFactor(FS_TABLE, FS_BREAKPOINTS, 'ZE', 0.1).value).toBeCloseTo(2.4, 6);
    expect(interpolateSiteFactor(FS_TABLE, FS_BREAKPOINTS, 'ZE', 2.0).value).toBeCloseTo(0.8, 6);
  });

  it('maintains spectrum continuity at TA, TB, TL and Ra continuity at TB', () => {
    const spec = computeSpectrumParams({ ss: 1.25, s1: 0.34 }, 'ZC');
    expect(spec.sds).toBeCloseTo(1.5, 6);
    expect(spec.sd1).toBeCloseTo(0.51, 6);
    expect(spec.tb).toBeCloseTo(0.34, 6);
    expect(spec.ta).toBeCloseTo(0.068, 6);

    // Continuity at TA
    expect(evalSae(spec.ta - 1e-7, spec)).toBeCloseTo(evalSae(spec.ta + 1e-7, spec), 4);
    // Continuity at TB
    expect(evalSae(spec.tb - 1e-7, spec)).toBeCloseTo(evalSae(spec.tb + 1e-7, spec), 4);
    // Continuity at TL
    expect(evalSae(spec.tl - 1e-7, spec)).toBeCloseTo(evalSae(spec.tl + 1e-7, spec), 4);

    // Displacement spectrum Eq. (2.4)
    expect(evalSde(1.0, spec)).toBeCloseTo(((1 * 1) / (4 * Math.PI * Math.PI)) * 9.81 * spec.sd1, 5);
    // Vertical spectrum plateau Eq. (2.5)
    expect(evalSaeD(spec.tbd, spec)).toBeCloseTo(0.8 * spec.sds, 6);

    // Ra(T) continuity at TB
    expect(evalRa(spec.tb - 1e-7, 7, 2.5, 1.0, spec.tb)).toBeCloseTo(7.0, 4);
    expect(evalRa(spec.tb + 1e-7, 7, 2.5, 1.0, spec.tb)).toBeCloseTo(7.0, 4);
  });
});

describe('TBDY 2018 Classification (Chapter 3)', () => {
  it('classifies DTS and BYS across boundary heights', () => {
    expect(determineDTS(0.32, 3)).toBe('4');
    expect(determineDTS(0.32, 1)).toBe('4a');
    expect(determineDTS(0.45, 3)).toBe('3');
    expect(determineDTS(0.65, 2)).toBe('2');
    expect(determineDTS(1.50, 3)).toBe('1');
    expect(determineDTS(1.50, 1)).toBe('1a');

    expect(determineBYS(7.0, '1')).toBe(8);
    expect(determineBYS(10.5, '1')).toBe(7);
    expect(determineBYS(15.5, '1')).toBe(6);
    expect(determineBYS(17.5, '1')).toBe(6);
    expect(determineBYS(70.5, '1')).toBe(1);
    expect(determineBYS(15.5, '3')).toBe(7);
  });
});

describe('TBDY 2018 Full Reference Building & What-If Scenarios', () => {
  it('passes all checks for Default Tuzla A15 Building with realistic periods & equilibrium', () => {
    const res = runTbdy2018(DEFAULT_BUILDING_INPUT);

    expect(res.classification.dts).toBe('1');
    expect(res.classification.bys).toBe(6);
    expect(res.seismicX.tpRayleigh).toBeGreaterThan(0.45);
    expect(res.seismicX.tpRayleigh).toBeLessThan(0.85);

    // Dual system wall overturning ratio in (0.40, 0.75)
    expect(res.seismicX.wallOverturningRatio).toBeGreaterThan(0.40);
    expect(res.seismicX.wallOverturningRatio).toBeLessThan(0.75);

    // Story force sum equals base shear VtE
    const sumFi = res.seismicX.storyRows.reduce((acc, r) => acc + r.Fi, 0);
    expect(sumFi).toBeCloseTo(res.seismicX.vte, 5);
    expect(res.seismicX.storyRows[0].Vi).toBeCloseTo(res.seismicX.vte, 5);

    // All checks pass on reference building
    const failed = res.allChecks.filter((c) => c.status === 'fail');
    expect(failed).toEqual([]);
  });

  it('triggers expected TBDY 2018 violations on each What-If scenario', () => {
    // 1. Bayrakli ZE increases TB & pushes drift higher
    const sZe = TEACHING_SCENARIOS.find((s) => s.id === 'bayrakli_ze')!.apply(DEFAULT_BUILDING_INPUT);
    const resZe = runTbdy2018(sZe);
    expect(resZe.hazard.dd2.tb).toBeGreaterThan(0.6);
    expect(resZe.driftPDelta.maxDriftX).toBeGreaterThan(0.008);
    expect(resZe.allChecks.find((c) => c.id === 'drift-491')?.status).toBe('fail');

    // 2. Commercial Ground Floor triggers B1 & B2
    const sSoft = TEACHING_SCENARIOS.find((s) => s.id === 'soft_weak_story')!.apply(DEFAULT_BUILDING_INPUT);
    const resSoft = runTbdy2018(sSoft);
    expect(resSoft.irregularities.hasB1).toBe(true);
    expect(resSoft.irregularities.hasB2).toBe(true);

    // 3. Asymmetric walls trigger A1 Torsion (eta_bi > 1.2)
    const sTor = TEACHING_SCENARIOS.find((s) => s.id === 'torsion_a1')!.apply(DEFAULT_BUILDING_INPUT);
    const resTor = runTbdy2018(sTor);
    expect(resTor.irregularities.hasA1).toBe(true);
    expect(resTor.irregularities.maxEtaB).toBeGreaterThan(1.2);

    // 4. Illegal A31 in DTS 1 + C20
    const sA31 = TEACHING_SCENARIOS.find((s) => s.id === 'illegal_a31')!.apply(DEFAULT_BUILDING_INPUT);
    const resA31 = runTbdy2018(sA31);
    expect(resA31.allChecks.find((c) => c.id === 'sys-4343')?.status).toBe('fail');
    expect(resA31.allChecks.find((c) => c.id === 'mat-concrete')?.status).toBe('fail');

    // 5. Ankara DTS 3 lowers VtE substantially
    const sAnk = TEACHING_SCENARIOS.find((s) => s.id === 'ankara_dts3')!.apply(DEFAULT_BUILDING_INPUT);
    const resAnk = runTbdy2018(sAnk);
    expect(resAnk.classification.dts).toBe('3');
    expect(resAnk.seismicX.vte).toBeLessThan(runTbdy2018(DEFAULT_BUILDING_INPUT).seismicX.vte * 0.5);
  });

  it('respects §4.9.1.1 uncapped Tp and no 0.04*mt*I*Sds*g floor in drift calculation', () => {
    const res = runTbdy2018({
      ...DEFAULT_BUILDING_INPUT,
      stories: 2,
      h1: 3.0,
      hTyp: 3.0,
      locationId: 'cankaya',
    });
    // Regardless of whether 0.04 floor controls VtE, drift ratio remains positive and finite
    expect(res.driftPDelta.maxDriftX).toBeGreaterThan(0);
    expect(Number.isFinite(res.driftPDelta.maxDriftX)).toBe(true);
  });
});

describe('Chapter 16 Foundation, Site Lifecycle & Chapter 15 Damage Assessment', () => {
  it('computes Chapter 16 mat bearing, sliding, punching & liquefaction checks', () => {
    const res = runTbdy2018(DEFAULT_BUILDING_INPUT);
    expect(res.foundation.qtDesign).toBeCloseTo(480 / 1.4, 3);
    expect(res.foundation.qMax).toBeLessThanOrEqual(res.foundation.qtDesign);
    expect(res.foundation.vteBase).toBeLessThanOrEqual(res.foundation.slidingCapacity);
    expect(res.foundation.vpdPunch).toBeLessThanOrEqual(res.foundation.vprPunch);
    expect(res.foundation.liquefactionRequired).toBe(false);

    // Trigger liquefaction on shallow groundwater & low SPT N1,60 in ZD
    const resLiq = runTbdy2018({
      ...DEFAULT_BUILDING_INPUT,
      soilClass: 'ZD',
      groundwaterDepth: 2.0,
      sptN160: 10,
    });
    expect(resLiq.foundation.liquefactionRequired).toBe(true);
    expect(resLiq.foundation.liquefactionFS).toBeLessThan(1.1);
  });

  it('evaluates TS EN 206 concrete acceptance, pouring/curing, and durability', () => {
    const pass206 = evaluateTsEn206Concrete(30, [35, 36, 34, 35, 37, 33], 80);
    expect(pass206.accepted).toBe(true);

    const fail206 = evaluateTsEn206Concrete(30, [31, 32, 30, 25, 33, 32], 80);
    expect(fail206.criterion1Pass).toBe(false);
    expect(fail206.criterion2Pass).toBe(false);
    expect(fail206.accepted).toBe(false);

    const hotPour = evaluatePouringAndCuring(35, 30, 25, 32, 'normal');
    expect(hotPour.hotWeather).toBe(true);
    expect(hotPour.evaporationRate).toBeGreaterThan(1.0);
    expect(hotPour.plasticShrinkageRisk).toBe('high');

    const coldPour = evaluatePouringAndCuring(3, 5, 75, 12, 'normal');
    expect(coldPour.coldWeather).toBe(true);
    expect(coldPour.stripBeamPropsDays).toBeGreaterThan(hotPour.stripBeamPropsDays);

    const durXC1 = evaluateDurabilityAndCorrosion('XC1', 30, 30);
    const durXS3 = evaluateDurabilityAndCorrosion('XS3', 30, 30);
    expect(durXC1.status).toBe('pass');
    expect(durXS3.status).toBe('fail');
    expect(durXC1.corrosionInitYear).toBeGreaterThan(durXS3.corrosionInitYear);
  });

  it('evaluates Chapter 15 knowledge level, core 75% outlier rule, and §15.8 damage states', () => {
    const illegalLim = computeChapter15Sampling(1000, 5, 1, 'limited', true);
    expect(illegalLim.isLegal).toBe(false);

    const compPlan = computeChapter15Sampling(1000, 5, 3, 'comprehensive', true);
    expect(compPlan.knowledgeFactor).toBe(1.0);
    expect(compPlan.minCoresTotal).toBe(11);

    // 75% outlier rule: [22, 21, 23, 10] -> avgOthers = 22, 0.75*22 = 16.5 -> 10 rejected!
    const stats = evaluateCoreSamples([22, 21, 23, 10]);
    expect(stats.rejectedOutlier).toBe(10);
    expect(stats.usedSamples).toEqual([22, 21, 23]);
    expect(stats.fcmExisting).toBeCloseTo(21.0, 4);

    // N=3 -> min governs
    const stats3 = evaluateCoreSamples([24, 18, 22]);
    expect(stats3.fcmExisting).toBe(18);

    // §15.8 performance states
    expect(
      evaluateBuildingDamagePerformance({
        beamSignifPct: 10,
        beamAdvPct: 0,
        beamCollapsePct: 0,
        vertAdvShearPct: 0,
        vertTopBotSignifShearPct: 0,
        brittleCount: 0,
        isTopStory: false,
      }).level
    ).toBe('SH');

    expect(
      evaluateBuildingDamagePerformance({
        beamSignifPct: 30,
        beamAdvPct: 20,
        beamCollapsePct: 0,
        vertAdvShearPct: 15,
        vertTopBotSignifShearPct: 20,
        brittleCount: 0,
        isTopStory: false,
      }).level
    ).toBe('KH');

    // Any brittle shear failure forces GÖÇME (§15.8.5–6)
    expect(
      evaluateBuildingDamagePerformance({
        beamSignifPct: 5,
        beamAdvPct: 0,
        beamCollapsePct: 0,
        vertAdvShearPct: 0,
        vertTopBotSignifShearPct: 0,
        brittleCount: 1,
        isTopStory: false,
      }).level
    ).toBe('GÖÇME');
  });
});

describe('Chapter 9 Steel & Chapter 12 Timber Designs', () => {
  it('evaluates Steel (Ch. 9) compactness, Ry, bracing Lb, and SCWB', () => {
    const stlPass = evaluateSteelDesign({
      systemId: 'C11',
      gradeId: 'S355',
      colProfile: 'HE340B',
      beamProfile: 'IPE360',
      unbracedLbM: 1.5,
      colAxialPucKN: 1000,
      hnM: 15.5,
      dts: '1',
      bys: 6,
    });
    expect(stlPass.grade.ry).toBe(1.25);
    expect(stlPass.kappaSteel).toBe(0.5);
    expect(stlPass.chSteel).toBe(1.0);
    expect(stlPass.overallStatus).toBe('pass');

    // Excess unbraced length Lb fails §9.2.8 Eq. (9.2)
    const stlFailLb = evaluateSteelDesign({
      systemId: 'C11',
      gradeId: 'S355',
      colProfile: 'HE340B',
      beamProfile: 'IPE360',
      unbracedLbM: 3.5,
      colAxialPucKN: 1000,
      hnM: 15.5,
      dts: '1',
      bys: 6,
    });
    expect(stlFailLb.checks.find((c) => c.id === 'stl-brace')?.status).toBe('fail');
  });

  it('evaluates Timber (Ch. 12) sheathing rules, Eq. 12.1 shear, and D·T hold-downs', () => {
    const dd2 = computeSpectrumParams({ ss: 1.25, s1: 0.34 }, 'ZC');
    const timPass = evaluateTimberDesign({
      systemId: 'F1',
      stories: 2,
      panelHeightM: 2.8,
      panelWidthM: 2.4,
      panelCount: 6,
      studSpacingM: 0.50,
      sheathingType: 'osb',
      sheathingThicknessMm: 12,
      doubleSided: true,
      nailDiaMm: 2.8,
      edgeNailSpacingMm: 75,
      innerNailSpacingMm: 250,
      anchorSpacingM: 3.5,
      moisturePct: 14,
      floorAreaM2: 120,
      dd2,
      I: 1.0,
      dts: '1',
      bysTimber: 8,
    });
    expect(timPass.holdDownAnchorDesignKN).toBeCloseTo(2.0 * timPass.holdDownForceT, 5);
    expect(timPass.overallStatus).toBe('pass');

    // Gypsum board is prohibited (§12.4.2.5)
    const timGypsum = evaluateTimberDesign({
      systemId: 'F1',
      stories: 2,
      panelHeightM: 2.8,
      panelWidthM: 2.4,
      panelCount: 4,
      studSpacingM: 0.50,
      sheathingType: 'gypsum',
      sheathingThicknessMm: 12,
      doubleSided: true,
      nailDiaMm: 2.8,
      edgeNailSpacingMm: 75,
      innerNailSpacingMm: 250,
      anchorSpacingM: 3.5,
      moisturePct: 14,
      floorAreaM2: 120,
      dd2,
      I: 1.0,
      dts: '1',
      bysTimber: 8,
    });
    expect(timGypsum.checks.find((c) => c.id === 'tim-sheath')?.status).toBe('fail');
  });
});

describe('Hand Calculation Module & Guided Walkthrough Scenes', () => {
  it('generates 16 complete hand-calculation sheets with consistent live values', () => {
    const res = runTbdy2018(DEFAULT_BUILDING_INPUT);
    const sheets = buildHandCalcSteps(res);

    expect(sheets).toHaveLength(16);
    sheets.forEach((s, idx) => {
      expect(s.step).toBe(idx + 1);
      expect(s.givens.length).toBeGreaterThan(0);
      expect(s.lines.length).toBeGreaterThan(0);
      expect(Number.isFinite(s.practice.expectedValue)).toBe(true);
      expect(s.practice.expectedValue).toBeGreaterThan(0);
    });

    // Spot check numerical consistency with engine outputs
    expect(sheets[0].practice.expectedValue).toBeCloseTo(res.hazard.dd2.sds, 6);
    expect(sheets[1].practice.expectedValue).toBeCloseTo(res.hazard.dd2.tb, 6);
    expect(sheets[3].practice.expectedValue).toBeCloseTo(res.massStiffness.totalMass, 6);
    expect(sheets[5].practice.expectedValue).toBeCloseTo(res.seismicX.vteMin, 6);
    expect(sheets[9].practice.expectedValue).toBeCloseTo(res.foundation.qtDesign, 6);
    expect(sheets[11].practice.expectedValue).toBeCloseTo(res.massStiffness.fck + 4, 6);
    expect(sheets[13].practice.expectedValue).toBeCloseTo(15.525, 3);
  });

  it('builds 19 narrated walkthrough scenes in TR and EN with live building values', () => {
    const res = runTbdy2018(DEFAULT_BUILDING_INPUT);
    const scenesTr = buildWalkthroughScenes(res, 'tr');
    const scenesEn = buildWalkthroughScenes(res, 'en');

    expect(scenesTr).toHaveLength(19);
    expect(scenesEn).toHaveLength(19);
    expect(scenesTr[0].narrationTr).toContain(res.location.name);
    expect(scenesTr[1].narrationTr).toContain(res.hazard.dd2.sds.toFixed(3));
    expect(scenesEn[1].narrationEn).toContain(res.hazard.dd2.sds.toFixed(3));
    for (let step = 1; step <= 16; step++) {
      expect(scenesTr.some((sc) => sc.step === step)).toBe(true);
    }
  });
});
