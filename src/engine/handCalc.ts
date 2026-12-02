import { GRAVITY } from './constants';
import { computeChapter15Sampling, evaluateCoreSamples } from './damageAssessment';
import { evaluateSteelDesign } from './steelDesign';
import { evaluateTimberDesign } from './timberDesign';
import type { TbdyCalculationResult } from './types';

export interface HandCalcGiven {
  symbol: string;
  labelTr: string;
  labelEn: string;
  value: string;
}

export interface HandCalcLine {
  stepNo: number;
  descTr: string;
  descEn: string;
  formulaTex: string;
  calcTex: string;
  resultText: string;
  noteTr?: string;
  noteEn?: string;
}

export interface HandCalcPractice {
  promptTr: string;
  promptEn: string;
  unit: string;
  expectedValue: number;
  tolerancePct: number;
  hintTr: string;
  hintEn: string;
}

export interface HandCalcSheetData {
  step: number;
  clause: string;
  titleTr: string;
  titleEn: string;
  goalTr: string;
  goalEn: string;
  givens: HandCalcGiven[];
  lines: HandCalcLine[];
  practice: HandCalcPractice;
}

const f2 = (n: number) => n.toFixed(2);
const f3 = (n: number) => n.toFixed(3);
const f4 = (n: number) => n.toFixed(4);
const f1 = (n: number) => n.toFixed(1);
const f0 = (n: number) => n.toFixed(0);

export function buildHandCalcSteps(result: TbdyCalculationResult): HandCalcSheetData[] {
  const {
    input,
    location,
    hazard,
    classification,
    massStiffness,
    seismicX,
    irregularities,
    driftPDelta,
    rcDetailing,
    foundation,
  } = result;

  const dd2 = hazard.dd2;
  const fs = dd2.fs;
  const f1f = dd2.f1;

  // Step 1: Hazard & Soil
  const step1: HandCalcSheetData = {
    step: 1,
    clause: '§2.3.2 · Tablo 2.1–2.2',
    titleTr: 'Harita İvmeleri & Yerel Zemin Katsayıları (El Hesabı)',
    titleEn: 'Map Accelerations & Site Factors (Hand Calculation)',
    goalTr: `${location.name} (${input.soilClass}) için DD-2 spektral tasarım ivmelerini doğrusal enterpolasyonla kağıt üzerinde hesaplamak.`,
    goalEn: `Compute DD-2 design spectral accelerations for ${location.name} (${input.soilClass}) via linear interpolation by hand.`,
    givens: [
      { symbol: 'S_S', labelTr: 'Kısa periyot harita ivmesi', labelEn: 'Short-period map accel.', value: f3(dd2.ss) },
      { symbol: 'S_1', labelTr: '1.0 s harita ivmesi', labelEn: '1.0 s map accel.', value: f3(dd2.s1) },
      { symbol: 'Zemin', labelTr: 'Yerel zemin sınıfı', labelEn: 'Site class', value: input.soilClass },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Tablo 2.1’den F_S için doğrusal enterpolasyon',
        descEn: 'Linear interpolation for F_S from Table 2.1',
        formulaTex: 'F_S = F_{S,alt} + \\frac{S_S - S_{S,alt}}{S_{S,\\ddot{u}st} - S_{S,alt}} (F_{S,\\ddot{u}st} - F_{S,alt})',
        calcTex: fs.isClamped
          ? `S_S \\text{ sınır dışında } \\Rightarrow F_S = ${f3(fs.value)}`
          : `${f2(fs.lowerVal)} + \\frac{${f3(dd2.ss)} - ${f2(fs.lowerKey)}}{${f2(fs.upperKey)} - ${f2(fs.lowerKey)}} (${f2(fs.upperVal)} - ${f2(fs.lowerVal)})`,
        resultText: `F_S = ${f3(fs.value)}`,
      },
      {
        stepNo: 2,
        descTr: 'Kısa periyot tasarım spektral ivme katsayısı S_DS (Denk. 2.1)',
        descEn: 'Short-period design spectral acceleration S_DS (Eq. 2.1)',
        formulaTex: 'S_{DS} = S_S \\cdot F_S',
        calcTex: `${f3(dd2.ss)} \\times ${f3(fs.value)}`,
        resultText: `S_{DS} = ${f3(dd2.sds)} g`,
      },
      {
        stepNo: 3,
        descTr: 'Tablo 2.2’den F_1 için doğrusal enterpolasyon',
        descEn: 'Linear interpolation for F_1 from Table 2.2',
        formulaTex: 'F_1 = F_{1,alt} + \\frac{S_1 - S_{1,alt}}{S_{1,\\ddot{u}st} - S_{1,alt}} (F_{1,\\ddot{u}st} - F_{1,alt})',
        calcTex: f1f.isClamped
          ? `S_1 \\text{ sınır dışında } \\Rightarrow F_1 = ${f3(f1f.value)}`
          : `${f2(f1f.lowerVal)} + \\frac{${f3(dd2.s1)} - ${f2(f1f.lowerKey)}}{${f2(f1f.upperKey)} - ${f2(f1f.lowerKey)}} (${f2(f1f.upperVal)} - ${f2(f1f.lowerVal)})`,
        resultText: `F_1 = ${f3(f1f.value)}`,
      },
      {
        stepNo: 4,
        descTr: '1.0 s tasarım spektral ivme katsayısı S_D1 (Denk. 2.1)',
        descEn: '1.0 s design spectral acceleration S_D1 (Eq. 2.1)',
        formulaTex: 'S_{D1} = S_1 \\cdot F_1',
        calcTex: `${f3(dd2.s1)} \\times ${f3(f1f.value)}`,
        resultText: `S_{D1} = ${f3(dd2.sd1)} g`,
      },
    ],
    practice: {
      promptTr: `Verilen S_S = ${f3(dd2.ss)} ve F_S = ${f3(fs.value)} değerleriyle kısa periyot tasarım ivmesi S_DS değerini hesaplayınız.`,
      promptEn: `Given S_S = ${f3(dd2.ss)} and F_S = ${f3(fs.value)}, compute the short-period design acceleration S_DS.`,
      unit: 'g',
      expectedValue: dd2.sds,
      tolerancePct: 3,
      hintTr: 'Denk. (2.1): S_DS = S_S × F_S',
      hintEn: 'Eq. (2.1): S_DS = S_S × F_S',
    },
  };

  // Step 2: Spectrum & Reduction
  const tp = seismicX.tpBaseShear;
  const rEff = seismicX.rEffective;
  const dFactor = classification.system.D;
  const step2: HandCalcSheetData = {
    step: 2,
    clause: '§2.3.4 · §4.4.1',
    titleTr: 'Tasarım Spektrumu Köşe Periyotları & Azaltma (El Hesabı)',
    titleEn: 'Design Spectrum Corner Periods & Reduction (Hand Calculation)',
    goalTr: 'Spektrum köşe periyotlarını (T_A, T_B) ve hakim periyotta azaltılmış spektral ivmeyi S_aR(T_p) hesaplamak.',
    goalEn: 'Compute spectrum corner periods (T_A, T_B) and reduced spectral acceleration S_aR(T_p).',
    givens: [
      { symbol: 'S_DS', labelTr: 'Kısa periyot ivmesi', labelEn: 'Short-period accel.', value: `${f3(dd2.sds)} g` },
      { symbol: 'S_D1', labelTr: '1.0 s ivmesi', labelEn: '1.0 s accel.', value: `${f3(dd2.sd1)} g` },
      { symbol: 'T_p', labelTr: 'Etkin bina periyodu', labelEn: 'Effective period', value: `${f3(tp)} s` },
      { symbol: 'R / D / I', labelTr: 'Sistem katsayıları', labelEn: 'System factors', value: `${f1(rEff)} / ${f1(dFactor)} / ${f1(classification.I)}` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Spektrum köşe periyotları T_A ve T_B (Denk. 2.3)',
        descEn: 'Spectrum corner periods T_A and T_B (Eq. 2.3)',
        formulaTex: 'T_A = 0.2 \\frac{S_{D1}}{S_{DS}}, \\quad T_B = \\frac{S_{D1}}{S_{DS}}',
        calcTex: `T_A = 0.2 \\times \\frac{${f3(dd2.sd1)}}{${f3(dd2.sds)}} = ${f3(dd2.ta)} \\text{ s}, \\quad T_B = \\frac{${f3(dd2.sd1)}}{${f3(dd2.sds)}}`,
        resultText: `T_B = ${f3(dd2.tb)} s`,
      },
      {
        stepNo: 2,
        descTr: 'Yatay elastik spektral ivme S_ae(T_p) (Denk. 2.2)',
        descEn: 'Horizontal elastic spectral acceleration S_ae(T_p) (Eq. 2.2)',
        formulaTex: tp <= dd2.tb ? 'S_{ae}(T_p) = S_{DS} \\quad (T_A \\le T_p \\le T_B)' : 'S_{ae}(T_p) = \\frac{S_{D1}}{T_p} \\quad (T_B < T_p \\le T_L)',
        calcTex: tp <= dd2.tb ? `S_{ae} = ${f3(dd2.sds)}` : `\\frac{${f3(dd2.sd1)}}{${f3(tp)}}`,
        resultText: `S_{ae} = ${f3(seismicX.saeBaseShear)} g`,
      },
      {
        stepNo: 3,
        descTr: 'Deprem yükü azaltma katsayısı R_a(T_p) (Denk. 4.1)',
        descEn: 'Seismic load reduction factor R_a(T_p) (Eq. 4.1)',
        formulaTex: tp > dd2.tb ? 'R_a(T_p) = \\frac{R}{I}' : 'R_a(T_p) = D + \\left(\\frac{R}{I} - D\\right)\\frac{T_p}{T_B}',
        calcTex:
          tp > dd2.tb
            ? `\\frac{${f1(rEff)}}{${f1(classification.I)}}`
            : `${f1(dFactor)} + \\left(\\frac{${f1(rEff)}}{${f1(classification.I)}} - ${f1(dFactor)}\\right)\\frac{${f3(tp)}}{${f3(dd2.tb)}}`,
        resultText: `R_a = ${f3(seismicX.raBaseShear)}`,
      },
      {
        stepNo: 4,
        descTr: 'Azaltılmış tasarım spektral ivmesi S_aR(T_p) (Denk. 4.8)',
        descEn: 'Reduced design spectral acceleration S_aR(T_p) (Eq. 4.8)',
        formulaTex: 'S_{aR}(T_p) = \\frac{S_{ae}(T_p)}{R_a(T_p)}',
        calcTex: `\\frac{${f3(seismicX.saeBaseShear)}}{${f3(seismicX.raBaseShear)}}`,
        resultText: `S_{aR} = ${f4(seismicX.saRBaseShear)} g`,
      },
    ],
    practice: {
      promptTr: `S_D1 = ${f3(dd2.sd1)} g ve S_DS = ${f3(dd2.sds)} g için üst köşe periyodu T_B değerini hesaplayınız.`,
      promptEn: `For S_D1 = ${f3(dd2.sd1)} g and S_DS = ${f3(dd2.sds)} g, compute the upper corner period T_B.`,
      unit: 's',
      expectedValue: dd2.tb,
      tolerancePct: 3,
      hintTr: 'Denk. (2.3): T_B = S_D1 / S_DS',
      hintEn: 'Eq. (2.3): T_B = S_D1 / S_DS',
    },
  };

  // Step 3: Classification
  const step3: HandCalcSheetData = {
    step: 3,
    clause: '§3.1–3.4 · Tablo 3.1–3.4',
    titleTr: 'Bina Yüksekliği, DTS ve BYS Sınıflandırması (El Hesabı)',
    titleEn: 'Building Height, DTS & BYS Classification (Hand Calculation)',
    goalTr: 'Toplam bina yüksekliği H_N’yi hesaplayıp DTS ve BYS sınıflarını tablolardan okumak.',
    goalEn: 'Calculate total building height H_N and determine DTS and BYS classes from tables.',
    givens: [
      { symbol: 'N', labelTr: 'Kat adedi', labelEn: 'Stories', value: `${input.stories}` },
      { symbol: 'h_1 / h_{tip}', labelTr: 'Zemin / Normal kat yük.', labelEn: 'Ground / Typ. height', value: `${f2(input.h1)} m / ${f2(input.hTyp)} m` },
      { symbol: 'S_DS / BKS', labelTr: 'Tasarım ivmesi / Kullanım', labelEn: 'Design accel. / Use', value: `${f3(dd2.sds)} g / BKS ${classification.bks}` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Toplam bina yüksekliği H_N hesabı',
        descEn: 'Total building height H_N calculation',
        formulaTex: 'H_N = h_1 + (N - 1) \\cdot h_{tip}',
        calcTex: `${f2(input.h1)} + (${input.stories} - 1) \\times ${f2(input.hTyp)}`,
        resultText: `H_N = ${f2(classification.hn)} m`,
      },
      {
        stepNo: 2,
        descTr: 'Tablo 3.2’den Deprem Tasarım Sınıfı (DTS)',
        descEn: 'Seismic Design Class (DTS) from Table 3.2',
        formulaTex: 'S_{DS} \\text{ ve } BKS \\Rightarrow DTS',
        calcTex: `S_{DS} = ${f3(dd2.sds)},\\; BKS = ${classification.bks} \\Rightarrow DTS = ${classification.dts}`,
        resultText: `DTS = ${classification.dts}`,
      },
      {
        stepNo: 3,
        descTr: 'Tablo 3.3’ten Bina Yükseklik Sınıfı (BYS) ve Sistem Kontrolü',
        descEn: 'Building Height Class (BYS) & System Limit from Table 3.3 & 4.1',
        formulaTex: 'H_N \\text{ ve } DTS \\Rightarrow BYS \\ge BYS_{min}',
        calcTex: `H_N = ${f2(classification.hn)} \\text{ m} \\Rightarrow BYS = ${classification.bys} \\;(\\text{${classification.system.id} için } BYS_{min} = ${classification.system.minBys})`,
        resultText: classification.bys >= classification.system.minBys ? `BYS ${classification.bys} (UYGUN)` : `BYS ${classification.bys} (SINIR AŞILDI)`,
      },
    ],
    practice: {
      promptTr: `Zemin kat h_1 = ${f2(input.h1)} m ve ${input.stories - 1} normal kat h_tip = ${f2(input.hTyp)} m için toplam bina yüksekliği H_N değerini bulunuz.`,
      promptEn: `Compute total building height H_N for h_1 = ${f2(input.h1)} m and ${input.stories - 1} typical stories at ${f2(input.hTyp)} m.`,
      unit: 'm',
      expectedValue: classification.hn,
      tolerancePct: 2,
      hintTr: 'H_N = h_1 + (N - 1) × h_tip',
      hintEn: 'H_N = h_1 + (N - 1) × h_tip',
    },
  };

  // Step 4: Mass & Stiffness
  const lx = input.baysX * input.bayLenX;
  const ly = input.baysY * input.bayLenY;
  const typStory = massStiffness.stories[0];
  const typGi = typStory ? typStory.wi - typStory.livePartW - typStory.snowPartW : 0;
  const typQi = typStory && massStiffness.nLive > 0 ? typStory.livePartW / massStiffness.nLive : 0;
  const step4: HandCalcSheetData = {
    step: 4,
    clause: '§4.5.9 · Tablo 4.2–4.3',
    titleTr: 'Kat Deprem Kütlesi & Etkin Kesit Rijitliği (El Hesabı)',
    titleEn: 'Story Seismic Mass & Cracked Stiffness (Hand Calculation)',
    goalTr: 'Kat sabit/hareketli yüklerinden deprem ağırlığını W, kütleyi m_t ve beton elastisite modülünü E_c hesaplamak.',
    goalEn: 'Compute seismic weight W, mass m_t = W/g, and concrete modulus E_c by hand.',
    givens: [
      { symbol: 'A_{kat}', labelTr: 'Kat brüt alanı', labelEn: 'Floor area', value: `${f1(lx)} × ${f1(ly)} = ${f1(massStiffness.floorArea)} m²` },
      { symbol: 'n', labelTr: 'Hareketli yük katılım (Tablo 4.3)', labelEn: 'Live load factor', value: f2(massStiffness.nLive) },
      { symbol: 'f_{ck}', labelTr: 'Beton karakteristik dayanımı', labelEn: 'Concrete strength', value: `${massStiffness.fck} MPa` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Tipik 1. kat deprem ağırlığı w_1 = G_1 + n·Q_1 (Denk. 4.11)',
        descEn: 'Typical 1st story seismic weight w_1 = G_1 + n·Q_1 (Eq. 4.11)',
        formulaTex: 'w_1 = G_1 + n \\cdot Q_1',
        calcTex: `${f0(typGi)} + ${f2(massStiffness.nLive)} \\times ${f0(typQi)}`,
        resultText: `w_1 = ${f0(typStory?.wi ?? 0)} kN`,
      },
      {
        stepNo: 2,
        descTr: 'Toplam bina deprem kütlesi m_t = Σw_i / g',
        descEn: 'Total building seismic mass m_t = Σw_i / g',
        formulaTex: 'm_t = \\frac{W}{g} = \\frac{\\sum_{i=1}^N w_i}{9.81}',
        calcTex: `\\frac{${f0(massStiffness.totalWeight)}}{9.81}`,
        resultText: `m_t = ${f1(massStiffness.totalMass)} t`,
      },
      {
        stepNo: 3,
        descTr: 'Beton elastisite modülü E_c (TS 500) ve Tablo 4.2 çatlamış rijitlik',
        descEn: 'Concrete modulus E_c (TS 500) & Table 4.2 cracked stiffness',
        formulaTex: 'E_c = 3250\\sqrt{f_{ck}} + 14000, \\quad (EI)_{etkin} = 0.70\\,EI_{kol},\\;0.35\\,EI_{kir}',
        calcTex: `3250\\sqrt{${massStiffness.fck}} + 14000 = ${f0(massStiffness.EcMPa)} \\text{ MPa}`,
        resultText: `E_c = ${f0(massStiffness.EcMPa)} MPa`,
      },
    ],
    practice: {
      promptTr: `Toplam deprem ağırlığı W = ${f0(massStiffness.totalWeight)} kN için toplam kütleyi (m_t = W / 9.81) ton cinsinden bulunuz.`,
      promptEn: `Compute total seismic mass m_t = W / 9.81 in tonnes for W = ${f0(massStiffness.totalWeight)} kN.`,
      unit: 't',
      expectedValue: massStiffness.totalMass,
      tolerancePct: 2,
      hintTr: 'm_t = W / 9.81 (1 t = 9.81 kN)',
      hintEn: 'm_t = W / 9.81',
    },
  };

  // Step 5: Period & Modal
  let sumMdf2 = 0;
  let sumFdf = 0;
  for (const row of seismicX.storyRows) {
    sumMdf2 += row.mi * row.df * row.df;
    sumFdf += row.mi * GRAVITY * row.df;
  }
  const step5: HandCalcSheetData = {
    step: 5,
    clause: '§4.7.3 · Denk. (4.26–4.28)',
    titleTr: 'Ampirik Periyot, 1.4·T_pA Sınırı & Rayleigh Hesabı (El Hesabı)',
    titleEn: 'Empirical Period, 1.4·T_pA Cap & Rayleigh Method (Hand Calculation)',
    goalTr: 'Ampirik periyot T_pA ile Rayleigh periyodunu el hesabıyla karşılaştırıp hakim periyot üst sınırını belirlemek.',
    goalEn: 'Compare empirical T_pA with Rayleigh period and determine the §4.7.3.2 upper period cap.',
    givens: [
      { symbol: 'C_t', labelTr: 'Ampirik periyot katsayısı', labelEn: 'Empirical period coeff.', value: f3(seismicX.ct) },
      { symbol: 'H_N', labelTr: 'Bina yüksekliği', labelEn: 'Building height', value: `${f2(classification.hn)} m` },
      { symbol: 'Σm_i·d_fi²', labelTr: 'Rayleigh pay', labelEn: 'Rayleigh numerator', value: f4(sumMdf2) },
      { symbol: 'ΣF_fi·d_fi', labelTr: 'Rayleigh payda', labelEn: 'Rayleigh denominator', value: f2(sumFdf) },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Ampirik doğal titreşim periyodu T_pA (Denk. 4.27)',
        descEn: 'Empirical fundamental period T_pA (Eq. 4.27)',
        formulaTex: 'T_{pA} = C_t \\cdot H_N^{0.75}',
        calcTex: `${f3(seismicX.ct)} \\times ${f2(classification.hn)}^{0.75}`,
        resultText: `T_{pA} = ${f3(seismicX.tpEmpirical)} s`,
      },
      {
        stepNo: 2,
        descTr: 'Eşdeğer deprem yükü yöntemi periyot üst sınırı (§4.7.3.2)',
        descEn: 'Upper period limit for equivalent seismic load (§4.7.3.2)',
        formulaTex: 'T_{p,s\\ddot{i}n\\ddot{i}r} = 1.4 \\cdot T_{pA}',
        calcTex: `1.4 \\times ${f3(seismicX.tpEmpirical)}`,
        resultText: `1.4\\,T_{pA} = ${f3(seismicX.tpLimit)} s`,
      },
      {
        stepNo: 3,
        descTr: 'Rayleigh yöntemiyle hakim periyot T_p (Denk. 4.26) ve yönetmelik sınırı',
        descEn: 'Rayleigh fundamental period T_p (Eq. 4.26) & code cap',
        formulaTex: 'T_p = 2\\pi \\sqrt{\\frac{\\sum m_i d_{fi}^2}{\\sum F_{fi} d_{fi}}}, \\quad T_{p,esas} = \\min(T_p, 1.4\\,T_{pA})',
        calcTex: `2\\pi \\sqrt{\\frac{${f4(sumMdf2)}}{${f2(sumFdf)}}} = ${f3(seismicX.tpRayleigh)} \\text{ s} \\Rightarrow \\min(${f3(seismicX.tpRayleigh)}, ${f3(seismicX.tpLimit)})`,
        resultText: `T_{p,esas} = ${f3(seismicX.tpBaseShear)} s`,
      },
    ],
    practice: {
      promptTr: `C_t = ${f3(seismicX.ct)} ve H_N = ${f2(classification.hn)} m için ampirik periyot T_pA = C_t · H_N^0.75 değerini hesaplayınız.`,
      promptEn: `Compute the empirical period T_pA = C_t · H_N^0.75 for C_t = ${f3(seismicX.ct)} and H_N = ${f2(classification.hn)} m.`,
      unit: 's',
      expectedValue: seismicX.tpEmpirical,
      tolerancePct: 3,
      hintTr: 'Hesap makinesinde H_N^0.75 alıp C_t ile çarpın.',
      hintEn: 'Evaluate H_N^0.75 and multiply by C_t.',
    },
  };

  // Step 6: Base Shear & Story Distribution
  const topRow = seismicX.storyRows[seismicX.storyRows.length - 1];
  const step6: HandCalcSheetData = {
    step: 6,
    clause: '§4.7.1–4.7.2 · Denk. (4.19–4.24)',
    titleTr: 'Eşdeğer Taban Kesme Kuvveti V_tE & Kat Dağıtımı (El Hesabı)',
    titleEn: 'Equivalent Base Shear V_tE & Story Distribution (Hand Calculation)',
    goalTr: 'Taban kesme kuvveti V_tE’yi, 0.04 minimum sınırını ve en üst kat ek kuvveti ΔF_NE’yi elle hesaplamak.',
    goalEn: 'Compute base shear V_tE, the 0.04 minimum floor, and top-story extra force ΔF_NE by hand.',
    givens: [
      { symbol: 'm_t', labelTr: 'Toplam kütle', labelEn: 'Total mass', value: `${f1(massStiffness.totalMass)} t` },
      { symbol: 'S_aR(T_p)', labelTr: 'Azaltılmış spektral ivme', labelEn: 'Reduced spectral accel.', value: `${f4(seismicX.saRBaseShear)} g` },
      { symbol: 'I / S_DS', labelTr: 'Önem kats. / Kısa periyot ivmesi', labelEn: 'Importance / S_DS', value: `${f1(classification.I)} / ${f3(dd2.sds)} g` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Hesaplanan taban kesme kuvveti ve 0.04 alt sınırı (Denk. 4.19)',
        descEn: 'Calculated base shear and 0.04 minimum floor (Eq. 4.19)',
        formulaTex: 'V_{tE} = \\max\\left(m_t S_{aR}(T_p) g,\\; 0.04\\,m_t\\,I\\,S_{DS}\\,g\\right)',
        calcTex: `\\max(${f0(seismicX.vteCalc)},\\; 0.04 \\times ${f1(massStiffness.totalMass)} \\times ${f1(classification.I)} \\times ${f3(dd2.sds)} \\times 9.81 = ${f0(seismicX.vteMin)})`,
        resultText: `V_{tE} = ${f0(seismicX.vte)} kN`,
      },
      {
        stepNo: 2,
        descTr: 'En üst kata etkiyen ek eşdeğer deprem yükü ΔF_NE (Denk. 4.21)',
        descEn: 'Additional top-story seismic force ΔF_NE (Eq. 4.21)',
        formulaTex: '\\Delta F_{NE} = 0.0075 \\cdot N \\cdot V_{tE}',
        calcTex: `0.0075 \\times ${input.stories} \\times ${f0(seismicX.vte)}`,
        resultText: `\\Delta F_{NE} = ${f1(seismicX.deltaFNE)} kN`,
      },
      {
        stepNo: 3,
        descTr: 'En üst kat toplam yatay deprem kuvveti F_NE (Denk. 4.22)',
        descEn: 'Total top-story lateral force F_NE (Eq. 4.22)',
        formulaTex: 'F_{NE} = \\Delta F_{NE} + (V_{tE} - \\Delta F_{NE}) \\frac{m_N H_N}{\\sum m_j H_j}',
        calcTex: `\\text{Çatı katı (${input.stories}. kat) toplam yükü}`,
        resultText: `F_{NE} = ${f1(topRow?.Fi ?? 0)} kN`,
      },
    ],
    practice: {
      promptTr: `m_t = ${f1(massStiffness.totalMass)} t, I = ${f1(classification.I)} ve S_DS = ${f3(dd2.sds)} g için minimum taban kesme sınırını V_tE,min = 0.04·m_t·I·S_DS·9.81 hesaplayınız.`,
      promptEn: `Compute the minimum base shear floor V_tE,min = 0.04·m_t·I·S_DS·9.81 for m_t = ${f1(massStiffness.totalMass)} t, I = ${f1(classification.I)}, S_DS = ${f3(dd2.sds)} g.`,
      unit: 'kN',
      expectedValue: seismicX.vteMin,
      tolerancePct: 3,
      hintTr: '0.04 × m_t × I × S_DS × 9.81',
      hintEn: '0.04 × m_t × I × S_DS × 9.81',
    },
  };

  // Step 7: Irregularities
  const r0 = irregularities.rows[0];
  const r1 = irregularities.rows[1];
  const etaB = r0?.etaB_X ?? 1.0;
  const dbi = r0?.dbi_X ?? 1.0;
  const ae1 = r0?.aeX ?? 1.0;
  const ae2 = r1?.aeX ?? ae1;
  const etaC = r0?.etaC_X ?? 1.0;
  const step7: HandCalcSheetData = {
    step: 7,
    clause: '§3.6 · Tablo 3.6 · Denk. (4.29)',
    titleTr: 'A1 Burulma & B1 Zayıf Kat Düzensizlikleri (El Hesabı)',
    titleEn: 'A1 Torsional & B1 Weak Story Irregularities (Hand Calculation)',
    goalTr: 'Ek dışmerkezlik büyütme katsayısı D_bi ve zayıf kat kesme alanı oranı η_ci’yi el hesabıyla denetlemek.',
    goalEn: 'Check accidental eccentricity amplification D_bi and weak-story shear area ratio η_ci by hand.',
    givens: [
      { symbol: 'η_{bi,X}', labelTr: '1. kat burulma katsayısı', labelEn: 'Story 1 torsion ratio', value: f3(etaB) },
      { symbol: 'A_{e1,X}', labelTr: '1. kat etkin kesme alanı', labelEn: 'Story 1 eff. shear area', value: `${f2(ae1)} m²` },
      { symbol: 'A_{e2,X}', labelTr: '2. kat etkin kesme alanı', labelEn: 'Story 2 eff. shear area', value: `${f2(ae2)} m²` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'A1 burulma büyütme katsayısı D_bi (Denk. 4.29)',
        descEn: 'A1 torsional eccentricity amplification D_bi (Eq. 4.29)',
        formulaTex: 'D_{bi} = \\left(\\frac{\\eta_{bi}}{1.2}\\right)^2 \\quad (\\eta_{bi} > 1.2 \\text{ ise})',
        calcTex: etaB > 1.2 ? `\\left(\\frac{${f3(etaB)}}{1.2}\\right)^2` : `\\eta_{bi} = ${f3(etaB)} \\le 1.2 \\Rightarrow D_{bi} = 1.00`,
        resultText: `D_{bi} = ${f3(dbi)}`,
      },
      {
        stepNo: 2,
        descTr: 'B1 zayıf kat dayanım düzensizliği katsayısı η_ci (Tablo 3.6)',
        descEn: 'B1 weak story strength irregularity factor η_ci (Table 3.6)',
        formulaTex: '\\eta_{ci} = \\frac{(\\sum A_e)_i}{(\\sum A_e)_{i+1}} \\ge 0.80',
        calcTex: `\\frac{${f2(ae1)}}{${f2(ae2)}}`,
        resultText: `\\eta_{c1,X} = ${f3(etaC)}`,
      },
    ],
    practice: {
      promptTr: `1. kat etkin kesme alanı A_e1 = ${f2(ae1)} m² ve 2. kat A_e2 = ${f2(ae2)} m² için B1 zayıf kat oranı η_c1 = A_e1 / A_e2 değerini hesaplayınız.`,
      promptEn: `Compute the B1 weak-story ratio η_c1 = A_e1 / A_e2 for A_e1 = ${f2(ae1)} m² and A_e2 = ${f2(ae2)} m².`,
      unit: '-',
      expectedValue: etaC,
      tolerancePct: 3,
      hintTr: 'η_c1 = A_e1 / A_e2 (0.80’in altı B1 düzensizliğidir).',
      hintEn: 'η_c1 = A_e1 / A_e2 (below 0.80 triggers B1).',
    },
  };

  // Step 8: Drift & P-Delta
  const dRow0 = driftPDelta.rows[0];
  const saeDD3 = hazard.dd3.sds > 0 && seismicX.tpRayleigh <= hazard.dd3.tb
    ? hazard.dd3.sds
    : hazard.dd3.sd1 / Math.max(seismicX.tpRayleigh, 0.05);
  const saeDD2 = hazard.dd2.sds > 0 && seismicX.tpRayleigh <= hazard.dd2.tb
    ? hazard.dd2.sds
    : hazard.dd2.sd1 / Math.max(seismicX.tpRayleigh, 0.05);
  const step8: HandCalcSheetData = {
    step: 8,
    clause: '§4.9.1 – §4.9.3',
    titleTr: 'λ Oranı, Göreli Kat Ötelemesi & Deprem Derzi (El Hesabı)',
    titleEn: 'λ Ratio, Interstory Drift & Seismic Joint (Hand Calculation)',
    goalTr: 'DD-3/DD-2 öteleme oranını (λ), etkin göreli kat ötelemesini ve minimum deprem derzi genişliğini elle hesaplamak.',
    goalEn: 'Compute the DD-3/DD-2 drift factor λ, interstory drift ratio, and minimum seismic joint gap by hand.',
    givens: [
      { symbol: 'S_{ae,DD3}(T_p)', labelTr: 'DD-3 elastik ivme', labelEn: 'DD-3 elastic accel.', value: `${f3(saeDD3)} g` },
      { symbol: 'S_{ae,DD2}(T_p)', labelTr: 'DD-2 elastik ivme', labelEn: 'DD-2 elastic accel.', value: `${f3(saeDD2)} g` },
      { symbol: 'δ_{i,max}/h_i', labelTr: 'Etkin kat öteleme oranı', labelEn: 'Effective drift ratio', value: `${f4(dRow0 ? dRow0.deltaEffX / dRow0.hi : 0)}` },
      { symbol: 'H_N', labelTr: 'Bina yüksekliği', labelEn: 'Building height', value: `${f2(classification.hn)} m` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'DD-3 / DD-2 spektral ivme oranı λ (§4.9.1.1)',
        descEn: 'DD-3 / DD-2 spectral acceleration ratio λ (§4.9.1.1)',
        formulaTex: '\\lambda = \\frac{S_{ae,DD3}(T_p)}{S_{ae,DD2}(T_p)}',
        calcTex: `\\frac{${f3(saeDD3)}}{${f3(saeDD2)}}`,
        resultText: `\\lambda_X = ${f3(driftPDelta.lambdaX)}`,
      },
      {
        stepNo: 2,
        descTr: 'Sınırlandırılmış göreli kat ötelemesi kontrolü (Denk. 4.34)',
        descEn: 'Normalized interstory drift check (Eq. 4.34)',
        formulaTex: '\\lambda \\frac{\\delta_{i,max}}{h_i} \\le \\kappa \\cdot 0.008',
        calcTex: `${f3(driftPDelta.lambdaX)} \\times ${f4(dRow0 ? dRow0.deltaEffX / dRow0.hi : 0)} \\;(\\text{maks: } ${f4(driftPDelta.maxDriftX)})`,
        resultText: `${f2(driftPDelta.maxDriftX * 100)}\\% \\le ${f2(driftPDelta.driftLimit * 100)}\\%`,
      },
      {
        stepNo: 3,
        descTr: 'Minimum deprem derzi boşluğu (§4.9.3.2)',
        descEn: 'Minimum seismic joint gap (§4.9.3.2)',
        formulaTex: 'd_{min} = 30 + 10\\left(\\frac{H_N}{3} - 2\\right) \\text{ mm}',
        calcTex: `\\max\\left(30,\\; 30 + 10\\left(\\frac{${f2(classification.hn)}}{3} - 2\\right)\\right)`,
        resultText: `d_{gerekli} = ${f0(driftPDelta.seismicJointRequiredMm)} mm`,
      },
    ],
    practice: {
      promptTr: `S_ae,DD3(T_p) = ${f3(saeDD3)} g ve S_ae,DD2(T_p) = ${f3(saeDD2)} g için λ = S_ae,DD3 / S_ae,DD2 katsayısını hesaplayınız.`,
      promptEn: `Compute λ = S_ae,DD3 / S_ae,DD2 for S_ae,DD3(T_p) = ${f3(saeDD3)} g and S_ae,DD2(T_p) = ${f3(saeDD2)} g.`,
      unit: '-',
      expectedValue: driftPDelta.lambdaX,
      tolerancePct: 4,
      hintTr: 'λ = S_ae,DD3(T_p) / S_ae,DD2(T_p)',
      hintEn: 'λ = S_ae,DD3(T_p) / S_ae,DD2(T_p)',
    },
  };

  // Step 9: RC Detailing (Ch. 7)
  const col = rcDetailing.column;
  const beam = rcDetailing.beam;
  const joint = rcDetailing.joint;
  const wall = rcDetailing.wall;
  const acMm2 = col.b * 1000 * col.h * 1000;
  const step9: HandCalcSheetData = {
    step: 9,
    clause: 'Bölüm 7 · §7.3 – §7.6',
    titleTr: 'Kolon Eksenel Oranı, Kiriş V_e & Birleşim Kesmesi (El Hesabı)',
    titleEn: 'Column Axial Ratio, Beam V_e & Joint Shear (Hand Calculation)',
    goalTr: 'Bölüm 7’nin temel el hesabı kontrollerini: kolon eksenel yük oranı, kiriş kapasite kesmesi (Denk. 7.9) ve birleşim kesmesini (Denk. 7.11) hesaplamak.',
    goalEn: 'Hand-calculate Chapter 7 essentials: column axial ratio, beam capacity shear (Eq. 7.9), and joint shear (Eq. 7.11).',
    givens: [
      { symbol: 'b \\times h', labelTr: 'Kolon kesiti', labelEn: 'Column section', value: `${f0(col.b * 1000)} × ${f0(col.h * 1000)} mm` },
      { symbol: 'N_{dm} / f_{ck}', labelTr: 'Kolon eksenel yük / f_ck', labelEn: 'Col. axial load / f_ck', value: `${f0(col.ndm)} kN / ${massStiffness.fck} MPa` },
      { symbol: 'M_{pi}+M_{pj}', labelTr: 'Kiriş pekleşmeli momentleri', labelEn: 'Beam plastic moments', value: `${f1(beam.mpi)} + ${f1(beam.mpj)} kNm` },
      { symbol: 'l_n', labelTr: 'Kiriş net açıklığı', labelEn: 'Beam clear span', value: `${f2(beam.ln)} m` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Kolon eksenel basınç oranı (§7.3.1.2)',
        descEn: 'Column axial compression ratio (§7.3.1.2)',
        formulaTex: '\\frac{N_{dm}}{A_c \\cdot f_{ck}} \\le 0.40',
        calcTex: `\\frac{${f0(col.ndm)} \\times 10^3}{${f0(acMm2)} \\times ${massStiffness.fck}}`,
        resultText: `${f3(col.axialRatio)} \\le 0.40`,
      },
      {
        stepNo: 2,
        descTr: 'Kiriş kapasite kesme kuvveti V_e (Denk. 7.9)',
        descEn: 'Beam capacity shear V_e (Eq. 7.9)',
        formulaTex: 'V_e = V_{dy} + \\frac{M_{pi} + M_{pj}}{l_n}',
        calcTex: `${f1(beam.vdy)} + \\frac{${f1(beam.mpi)} + ${f1(beam.mpj)}}{${f2(beam.ln)}}`,
        resultText: `V_e = ${f1(beam.ve)} kN`,
      },
      {
        stepNo: 3,
        descTr: 'Kolon-kiriş birleşim bölgesi kesme kuvveti V_e (Denk. 7.11) ve perde H_cr',
        descEn: 'Beam-column joint shear V_e (Eq. 7.11) & wall critical height H_cr',
        formulaTex: 'V_e = 1.25\\,f_{yk}(A_{s1} + A_{s2}) - V_{kol}',
        calcTex: `1.25 \\times ${massStiffness.fyk} \\times (${f0(joint.as1)} + ${f0(joint.as2)})\\times 10^{-3} - ${f1(joint.vCol)} = ${f1(joint.ve)} \\text{ kN},\\; H_{cr} = ${f2(wall.hcr)} \\text{ m}`,
        resultText: `V_{e,birl} = ${f0(joint.ve)} kN`,
      },
    ],
    practice: {
      promptTr: `Kolon N_dm = ${f0(col.ndm)} kN, A_c = ${f0(acMm2)} mm² ve f_ck = ${massStiffness.fck} MPa için eksenel basınç oranını N_dm·1000 / (A_c·f_ck) hesaplayınız.`,
      promptEn: `Compute column axial ratio N_dm·1000 / (A_c·f_ck) for N_dm = ${f0(col.ndm)} kN, A_c = ${f0(acMm2)} mm², and f_ck = ${massStiffness.fck} MPa.`,
      unit: '-',
      expectedValue: col.axialRatio,
      tolerancePct: 4,
      hintTr: 'Birim dönüşümü: 1 kN = 1000 N, 1 MPa = 1 N/mm².',
      hintEn: 'Unit check: 1 kN = 1000 N, 1 MPa = 1 N/mm².',
    },
  };

  // Step 10: Foundation (Ch. 16)
  const wf = (foundation.bf * foundation.lf * foundation.lf) / 6;
  const step10: HandCalcSheetData = {
    step: 10,
    clause: 'Bölüm 16 · §16.6 – §16.8',
    titleTr: 'Radye Taban Basıncı, Taşıma Gücü & Kayma (El Hesabı)',
    titleEn: 'Mat Bearing Pressure, Capacity & Sliding (Hand Calculation)',
    goalTr: 'Radye temel taban gerilmesi q_max, tasarım taşıma gücü q_t = q_k/1.4 ve taban sürtünme direncini R_th elle hesaplamak.',
    goalEn: 'Hand-calculate mat peak bearing q_max, design bearing q_t = q_k/1.4, and base friction R_th.',
    givens: [
      { symbol: 'B_f \\times L_f', labelTr: 'Radye boyutları', labelEn: 'Mat dimensions', value: `${f1(foundation.bf)} × ${f1(foundation.lf)} m (A_f = ${f1(foundation.af)} m²)` },
      { symbol: 'N_f / M_f', labelTr: 'Toplam yük / Devrilme mom.', labelEn: 'Total load / Moment', value: `${f0(foundation.nfTotal)} kN / ${f0(foundation.mfTotal)} kNm` },
      { symbol: 'q_k', labelTr: 'Karakteristik zemin taşıma gücü', labelEn: 'Char. bearing capacity', value: `${f0(foundation.qkChar)} kPa` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Maksimum taban gerilmesi q_max = N_f/A_f + M_f/W_f',
        descEn: 'Peak bearing pressure q_max = N_f/A_f + M_f/W_f',
        formulaTex: 'q_{max} = \\frac{N_f}{A_f} + \\frac{M_f}{B_f L_f^2 / 6}',
        calcTex: `\\frac{${f0(foundation.nfTotal)}}{${f1(foundation.af)}} + \\frac{${f0(foundation.mfTotal)}}{${f1(wf)}}`,
        resultText: `q_{max} = ${f1(foundation.qMax)} kPa`,
      },
      {
        stepNo: 2,
        descTr: 'Tasarım taşıma gücü dayanımı q_t (§16.8.2)',
        descEn: 'Design bearing resistance q_t (§16.8.2)',
        formulaTex: 'q_t = \\frac{q_k}{\\gamma_{Rv}} = \\frac{q_k}{1.40}',
        calcTex: `\\frac{${f0(foundation.qkChar)}}{1.40}`,
        resultText: `q_t = ${f1(foundation.qtDesign)} kPa`,
      },
      {
        stepNo: 3,
        descTr: 'Taban sürtünme kayma direnci R_th (tanδ = 0.60, γ_Rh = 1.10)',
        descEn: 'Base friction sliding resistance R_th (tanδ = 0.60, γ_Rh = 1.10)',
        formulaTex: 'R_{th} = \\frac{0.9 \\cdot N_f \\cdot \\tan\\delta}{1.10}',
        calcTex: `\\frac{0.9 \\times ${f0(foundation.nfTotal)} \\times 0.60}{1.10}`,
        resultText: `R_{th} = ${f0(foundation.rthFriction)} kN`,
      },
    ],
    practice: {
      promptTr: `Karakteristik taşıma gücü q_k = ${f0(foundation.qkChar)} kPa için tasarım taşıma gücü q_t = q_k / 1.4 değerini hesaplayınız.`,
      promptEn: `Compute design bearing resistance q_t = q_k / 1.4 for q_k = ${f0(foundation.qkChar)} kPa.`,
      unit: 'kPa',
      expectedValue: foundation.qtDesign,
      tolerancePct: 2,
      hintTr: 'q_t = q_k / 1.40 (§16.8.2)',
      hintEn: 'q_t = q_k / 1.40 (§16.8.2)',
    },
  };

  // Step 11: Site Rebar & Pre-Pour QC
  const hookTail = Math.max(6 * input.colStirrupDia, 80);
  const mandrilDia = 5 * input.colStirrupDia;
  const lapLenMm = 50 * input.colLongBarDia;
  const lcMm = Math.max(col.h * 1000, ((input.h1 - input.beamDepth) * 1000) / 6, 500);
  const step11: HandCalcSheetData = {
    step: 11,
    clause: '§7.2.8 · TS 500',
    titleTr: '135° Kanca, Bindirme Boyu & Sarılma Bölgesi (Şantiye El Hesabı)',
    titleEn: '135° Hook, Lap Splice & Confinement Length (Site Hand Calculation)',
    goalTr: 'Şantiyede demirci ve kontrol mühendisinin şerit metre ile ölçtüğü kritik donatı boylarını elle hesaplamak.',
    goalEn: 'Hand-calculate the exact rebar lengths a site engineer verifies with a tape measure before concrete pour.',
    givens: [
      { symbol: '\\phi_{et}', labelTr: 'Kolon etriye çapı', labelEn: 'Column stirrup dia.', value: `${input.colStirrupDia} mm` },
      { symbol: '\\phi_{boy}', labelTr: 'Kolon boyuna donatı çapı', labelEn: 'Col. longitudinal dia.', value: `${input.colLongBarDia} mm` },
      { symbol: 'h_{kol} / l_n', labelTr: 'Kolon boyutu / Net kat yük.', labelEn: 'Col. depth / Clear height', value: `${f0(col.h * 1000)} mm / ${f0((input.h1 - input.beamDepth) * 1000)} mm` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: '135° özel deprem etriyesi düz kanca ucu (§7.2.8)',
        descEn: '135° seismic hook straight extension (§7.2.8)',
        formulaTex: 'L_{kanca} = \\max(6\\phi_{et},\\; 80 \\text{ mm}), \\quad D_{mandrel} \\ge 5\\phi_{et}',
        calcTex: `\\max(6 \\times ${input.colStirrupDia},\\; 80) = ${hookTail} \\text{ mm},\\; D_m = ${mandrilDia} \\text{ mm}`,
        resultText: `L_{kanca} = ${hookTail} mm`,
      },
      {
        stepNo: 2,
        descTr: 'Kolon orta 1/3 bindirmeli ek boyu (TS 500 / §7.3.6)',
        descEn: 'Column middle-third lap splice length (TS 500 / §7.3.6)',
        formulaTex: 'l_b \\approx 50\\,\\phi_{boy}',
        calcTex: `50 \\times ${input.colLongBarDia}`,
        resultText: `l_b = ${lapLenMm} mm (${f2(lapLenMm / 1000)} m)`,
      },
      {
        stepNo: 3,
        descTr: 'Kolon sarılma bölgesi uzunluğu l_c (§7.3.4)',
        descEn: 'Column confinement zone length l_c (§7.3.4)',
        formulaTex: 'l_c = \\max\\left(h_{kol},\\; \\frac{l_n}{6},\\; 500 \\text{ mm}\\right)',
        calcTex: `\\max(${f0(col.h * 1000)},\\; ${f0(((input.h1 - input.beamDepth) * 1000) / 6)},\\; 500)`,
        resultText: `l_c = ${f0(lcMm)} mm`,
      },
    ],
    practice: {
      promptTr: `Kolon boyuna donatı çapı φ = ${input.colLongBarDia} mm için orta 1/3 bindirme boyunu l_b = 50·φ (mm) olarak hesaplayınız.`,
      promptEn: `Compute middle-third lap splice length l_b = 50·φ (mm) for column bar φ = ${input.colLongBarDia} mm.`,
      unit: 'mm',
      expectedValue: lapLenMm,
      tolerancePct: 2,
      hintTr: 'l_b = 50 × φ_boy',
      hintEn: 'l_b = 50 × φ_boy',
    },
  };

  // Step 12: Concrete Pouring, Curing & TS EN 206
  const floorVolM3 = massStiffness.floorArea * (input.slabThickness + 0.08);
  const reqSets = Math.max(1, Math.ceil(floorVolM3 / 50));
  const crit1 = massStiffness.fck + 4;
  const crit2 = massStiffness.fck - 4;
  const evapSample = 5 * (Math.pow(30 + 18, 2.5) - 0.4 * Math.pow(30 + 18, 2.5)) * (18 + 4) * 1e-6;
  const step12: HandCalcSheetData = {
    step: 12,
    clause: 'TS EN 206 · TS EN 13670 · EBİS',
    titleTr: 'Beton Metrajı, EBİS Numune Sayısı & TS EN 206 Kabulü (El Hesabı)',
    titleEn: 'Pour Volume, EBİS Samples & TS EN 206 Conformity (Hand Calculation)',
    goalTr: '1 kat beton hacmini, zorunlu numune seti sayısını, Menzel buharlaşma hızını ve 28 günlük kabul sınırlarını hesaplamak.',
    goalEn: 'Hand-calculate 1-story concrete volume, required sample sets, Menzel evaporation, and 28-day acceptance thresholds.',
    givens: [
      { symbol: 'A_{kat}', labelTr: 'Kat alanı / Eşdeğer kalınlık', labelEn: 'Floor area / Equiv. thickness', value: `${f1(massStiffness.floorArea)} m² / ${f2(input.slabThickness + 0.08)} m` },
      { symbol: 'f_{ck}', labelTr: 'Karakteristik silindir dayanımı', labelEn: 'Char. cylinder strength', value: `${massStiffness.fck} MPa (${input.concreteGrade})` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: '1 kat döşeme+kiriş beton hacmi ve zorunlu EBİS numune seti',
        descEn: '1-story slab+beam concrete volume & required EBİS sample sets',
        formulaTex: 'V_{kat} = A_{kat}\\cdot (h_f + 0.08), \\quad n_{set} = \\lceil V_{kat}/50 \\rceil',
        calcTex: `${f1(massStiffness.floorArea)} \\times ${f2(input.slabThickness + 0.08)} = ${f1(floorVolM3)} \\text{ m}^3 \\Rightarrow \\lceil ${f1(floorVolM3)}/50 \\rceil`,
        resultText: `${f1(floorVolM3)} m³ (${reqSets} set)`,
      },
      {
        stepNo: 2,
        descTr: 'TS EN 206 başlangıç üretimi 28 günlük kabul kriterleri',
        descEn: 'TS EN 206 initial production 28-day acceptance criteria',
        formulaTex: 'f_{cm} \\ge f_{ck} + 4, \\quad f_{ci,min} \\ge f_{ck} - 4',
        calcTex: `f_{cm} \\ge ${massStiffness.fck} + 4 = ${crit1} \\text{ MPa},\\quad f_{ci,min} \\ge ${massStiffness.fck} - 4 = ${crit2} \\text{ MPa}`,
        resultText: `Ort ≥ ${crit1} / Min ≥ ${crit2} MPa`,
      },
      {
        stepNo: 3,
        descTr: 'Menzel buharlaşma hızı (örnek sıcak/rüzgarlı gün: T=30°C, RH=%40, V=18 km/h)',
        descEn: 'Menzel evaporation rate (hot/windy example: T=30°C, RH=40%, V=18 km/h)',
        formulaTex: 'E = 5\\left[(T_c+18)^{2.5} - r(T_a+18)^{2.5}\\right](V+4)\\cdot 10^{-6}',
        calcTex: `5\\left[48^{2.5} - 0.40\\cdot 48^{2.5}\\right](18+4)\\cdot 10^{-6}`,
        resultText: `E = ${f2(evapSample)} kg/m²/h (>1.0 RİSK)`,
      },
    ],
    practice: {
      promptTr: `Seçili ${input.concreteGrade} (f_ck = ${massStiffness.fck} MPa) betonu için TS EN 206 başlangıç üretimi ortalama dayanım alt sınırını (f_ck + 4) hesaplayınız.`,
      promptEn: `Compute the TS EN 206 initial production mean strength threshold (f_ck + 4) for ${input.concreteGrade} (f_ck = ${massStiffness.fck} MPa).`,
      unit: 'MPa',
      expectedValue: crit1,
      tolerancePct: 1,
      hintTr: 'Kriter 1: f_cm ≥ f_ck + 4 MPa',
      hintEn: 'Criterion 1: f_cm ≥ f_ck + 4 MPa',
    },
  };

  // Step 13: Durability & Maintenance
  const fckEff = Math.max(massStiffness.fck, 20);
  const gradeMod = Math.pow(30 / fckEff, 0.75);
  const kEffXS1 = 6.0 * gradeMod;
  const xc50 = kEffXS1 * Math.sqrt(50);
  const tInit = Math.pow(40 / kEffXS1, 2);
  const step13: HandCalcSheetData = {
    step: 13,
    clause: 'TS EN 206 · TS 500 Durabilite',
    titleTr: 'Karbonatlaşma Derinliği & Korozyon Başlangıç Ömrü (El Hesabı)',
    titleEn: 'Carbonation Depth & Corrosion Initiation Life (Hand Calculation)',
    goalTr: 'Kıyı ortamında (XS1, c = 40 mm) 50 yıllık karbonatlaşma cephesini ve korozyon başlangıç yılını elle tahmin etmek.',
    goalEn: 'Hand-calculate 50-year carbonation front and corrosion initiation year in coastal XS1 exposure (c = 40 mm).',
    givens: [
      { symbol: 'Sınıf / k_c', labelTr: 'Kıyı etki sınıfı XS1', labelEn: 'Coastal exposure XS1', value: 'k_c = 6.0 mm/√yıl' },
      { symbol: 'c', labelTr: 'Net paspayı', labelEn: 'Concrete cover', value: '40 mm' },
      { symbol: 'f_{ck}', labelTr: 'Aktif beton sınıfı', labelEn: 'Active concrete grade', value: `${massStiffness.fck} MPa` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Beton dayanımına bağlı geçirgenlik düzeltmesi k_etkin',
        descEn: 'Permeability-adjusted carbonation coefficient k_eff',
        formulaTex: 'k_{etkin} = k_c \\cdot \\left(\\frac{30}{f_{ck}}\\right)^{0.75}',
        calcTex: `6.0 \\times \\left(\\frac{30}{${fckEff}}\\right)^{0.75}`,
        resultText: `k_{etkin} = ${f2(kEffXS1)} mm/√yıl`,
      },
      {
        stepNo: 2,
        descTr: '50 yıl sonunda karbonatlaşma derinliği x_c(50) (Fick yasası)',
        descEn: 'Carbonation depth at 50 years x_c(50) (Fick’s law)',
        formulaTex: 'x_c(t) = k_{etkin}\\sqrt{t}',
        calcTex: `${f2(kEffXS1)} \\times \\sqrt{50} = ${f2(kEffXS1)} \\times 7.071`,
        resultText: `x_c(50) = ${f1(xc50)} mm`,
      },
      {
        stepNo: 3,
        descTr: 'Donatı yüzeyine ulaşma (korozyon başlangıç) süresi t_init',
        descEn: 'Time to rebar depassivation t_init',
        formulaTex: 't_{init} = \\left(\\frac{c}{k_{etkin}}\\right)^2',
        calcTex: `\\left(\\frac{40}{${f2(kEffXS1)}}\\right)^2`,
        resultText: `t_{init} = ${f1(Math.min(120, tInit))} yıl`,
      },
    ],
    practice: {
      promptTr: `k_etkin = ${f2(kEffXS1)} mm/√yıl için 50. yıldaki karbonatlaşma derinliğini x_c(50) = k_etkin · √50 (mm) hesaplayınız.`,
      promptEn: `Compute the 50-year carbonation depth x_c(50) = k_eff · √50 (mm) for k_eff = ${f2(kEffXS1)} mm/√yr.`,
      unit: 'mm',
      expectedValue: xc50,
      tolerancePct: 3,
      hintTr: '√50 ≈ 7.071; x_c(50) = k_etkin × 7.071',
      hintEn: '√50 ≈ 7.071; x_c(50) = k_eff × 7.071',
    },
  };

  // Step 14: Chapter 15 Existing Building & Core Stats
  const totalArea = massStiffness.floorArea * input.stories;
  const ch15Plan = computeChapter15Sampling(totalArea, input.stories, input.bks, 'comprehensive', true);
  const sampleCores = [18.5, 21.0, 22.4, 20.1, 11.8, 21.5];
  const coreStats = evaluateCoreSamples(sampleCores);
  const othersMean14 = (18.5 + 21.0 + 22.4 + 20.1 + 21.5) / 5; // 20.70
  const outlierThresh14 = 0.75 * othersMean14; // 15.525
  const step14: HandCalcSheetData = {
    step: 14,
    clause: 'Bölüm 15 · §15.2.5.3',
    titleTr: 'Mevcut Bina Karot Sayısı & %75 Sapan Numune Kuralı (El Hesabı)',
    titleEn: 'Existing Building Core Count & 75% Outlier Rule (Hand Calculation)',
    goalTr: 'Kapsamlı bilgi düzeyi için minimum karot adedini ve §15.2.5.3 istatistiksel karot dayanımını elle hesaplamak.',
    goalEn: 'Hand-calculate minimum core count for comprehensive knowledge and §15.2.5.3 core concrete strength.',
    givens: [
      { symbol: 'A_{top} / N', labelTr: 'Toplam inşaat alanı / Kat', labelEn: 'Total area / Stories', value: `${f0(totalArea)} m² / ${input.stories} kat` },
      { symbol: 'Karotlar', labelTr: 'Örnek 6 karot (MPa)', labelEn: 'Sample 6 cores (MPa)', value: '18.5, 21.0, 22.4, 20.1, 11.8, 21.5' },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Kapsamlı bilgi düzeyi minimum karot adedi (§15.2.5.3)',
        descEn: 'Minimum core samples for comprehensive knowledge (§15.2.5.3)',
        formulaTex: 'n_{min} = \\max\\left(9,\\; 3 + 2(N-1),\\; \\lceil A_{top}/400 \\rceil\\right)',
        calcTex: `\\max\\left(9,\\; ${3 + 2 * (input.stories - 1)},\\; ${Math.ceil(totalArea / 400)}\\right)`,
        resultText: `n_{min} = ${ch15Plan.minCoresTotal} adet`,
      },
      {
        stepNo: 2,
        descTr: 'En düşük karotun (11.8 MPa) %75 sapan numune testi',
        descEn: '75% outlier check on lowest core (11.8 MPa)',
        formulaTex: 'f_{min} < 0.75 \\cdot \\bar{f}_{di\\breve{g}er}',
        calcTex: `\\bar{f}_{di\\breve{g}er} = ${f2(othersMean14)},\\quad 0.75 \\times ${f2(othersMean14)} = ${f2(outlierThresh14)} > 11.8 \\text{ (ELENDİ)}`,
        resultText: `Sınır = ${f2(outlierThresh14)} MPa`,
      },
      {
        stepNo: 3,
        descTr: 'Mevcut beton dayanımı f_cm = max(ort − σ, 0.85·ort)',
        descEn: 'Existing concrete strength f_cm = max(mean − σ, 0.85·mean)',
        formulaTex: 'f_{cm} = \\max(\\bar{f} - \\sigma,\\; 0.85\\,\\bar{f})',
        calcTex: `\\max(${f2(coreStats.mean)} - ${f2(coreStats.stdDev)} = ${f2(coreStats.meanMinusStd)},\\; 0.85\\times ${f2(coreStats.mean)} = ${f2(coreStats.eightyFivePctMean)})`,
        resultText: `f_{cm} = ${f2(coreStats.fcmExisting)} MPa`,
      },
    ],
    practice: {
      promptTr: `Kalan 5 karotun ortalaması ${f2(othersMean14)} MPa olduğuna göre %75 sapan numune eleme sınırını (0.75 × ${f2(othersMean14)}) hesaplayınız.`,
      promptEn: `Given the mean of remaining 5 cores is ${f2(othersMean14)} MPa, compute the 75% outlier threshold (0.75 × ${f2(othersMean14)}).`,
      unit: 'MPa',
      expectedValue: outlierThresh14,
      tolerancePct: 2,
      hintTr: '0.75 × 20.70 MPa',
      hintEn: '0.75 × 20.70 MPa',
    },
  };

  // Step 15: Steel Structures (Ch. 9)
  const steelRes = evaluateSteelDesign({
    systemId: 'C11',
    gradeId: 'S355',
    colProfile: 'HE340B',
    beamProfile: 'IPE360',
    unbracedLbM: 1.5,
    colAxialPucKN: 1200,
    hnM: classification.hn,
    dts: classification.dts,
    bys: classification.bys,
  });
  const step15: HandCalcSheetData = {
    step: 15,
    clause: 'Bölüm 9 · Tablo 9.3 · §9.2.8 · §9.3.2',
    titleTr: 'Çelik Başlık Narinliği, Yanal Destek L_b & Güçlü Kolon (El Hesabı)',
    titleEn: 'Steel Flange Compactness, Bracing L_b & SCWB (Hand Calculation)',
    goalTr: 'Referans C11 çerçeve (HE340B / IPE360, S355) için başlık narinliği, maksimum yanal destek L_b ve güçlü kolon oranını elle hesaplamak.',
    goalEn: 'Hand-calculate flange compactness, max lateral bracing L_b, and SCWB ratio for reference C11 frame (HE340B / IPE360, S355).',
    givens: [
      { symbol: 'IPE360', labelTr: 'Kiriş profili (S355)', labelEn: 'Beam profile (S355)', value: `b_f=${steelRes.beam.bf}mm, t_f=${steelRes.beam.tf}mm, i_y=${steelRes.beam.iyMm}mm, W_{px}=${steelRes.beam.wpxCm3}cm³` },
      { symbol: 'HE340B', labelTr: 'Kolon profili (P_uc=1200kN)', labelEn: 'Column profile', value: `A=${steelRes.col.areaMm2}mm², W_{px}=${steelRes.col.wpxCm3}cm³` },
      { symbol: 'F_y / R_y', labelTr: 'S355 akma / Tablo 9.2', labelEn: 'S355 yield / Table 9.2', value: `355 MPa / R_y = 1.25` },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Kiriş başlık yerel burkulma narinliği (Tablo 9.3 — Yüksek sünek)',
        descEn: 'Beam flange compactness check (Table 9.3 — High ductility)',
        formulaTex: '\\frac{b_f}{2 t_f} \\le 0.30 \\sqrt{\\frac{E}{F_y}}',
        calcTex: `\\frac{170}{2\\times 12.7} = ${f2(steelRes.flangeSlendernessBeam)} \\le 0.30\\sqrt{\\frac{200000}{355}} = ${f2(steelRes.flangeLimit)}`,
        resultText: `${f2(steelRes.flangeSlendernessBeam)} \\le ${f2(steelRes.flangeLimit)}`,
      },
      {
        stepNo: 2,
        descTr: 'Kiriş yanal destek maksimum aralığı L_b,max (Denk. 9.2)',
        descEn: 'Beam maximum lateral bracing spacing L_b,max (Eq. 9.2)',
        formulaTex: 'L_{b,max} = 0.086 \\cdot i_y \\cdot \\frac{E}{F_y}',
        calcTex: `0.086 \\times ${steelRes.beam.iyMm} \\times \\frac{200000}{355} / 1000`,
        resultText: `L_{b,max} = ${f2(steelRes.lbMaxM)} m`,
      },
      {
        stepNo: 3,
        descTr: 'Güçlü kolon / zayıf kiriş oranı (Denk. 9.7–9.8b)',
        descEn: 'Strong-column / weak-beam ratio (Eq. 9.7–9.8b)',
        formulaTex: 'M_{pb}^* = 1.1\\,R_y\\,F_y\\,W_{px}, \\quad \\frac{\\sum M_{pc}^*}{\\sum M_{pb}^*} > 1.0',
        calcTex: `M_{pb}^* = ${f0(steelRes.mpbStarKNm)} \\text{ kNm},\\; M_{pc}^* = ${f0(steelRes.mpcStarKNm)} \\text{ kNm}`,
        resultText: `\\text{Oran} = ${f2(steelRes.scwbRatio)}\\times > 1.00`,
      },
    ],
    practice: {
      promptTr: `IPE360 (i_y = ${steelRes.beam.iyMm} mm) ve S355 (F_y = 355 MPa, E = 200000 MPa) için maksimum yanal destek aralığını L_b,max = 0.086·i_y·(E/F_y)/1000 (m) hesaplayınız.`,
      promptEn: `Compute max bracing spacing L_b,max = 0.086·i_y·(E/F_y)/1000 (m) for IPE360 (i_y = ${steelRes.beam.iyMm} mm) and S355.`,
      unit: 'm',
      expectedValue: steelRes.lbMaxM,
      tolerancePct: 3,
      hintTr: '0.086 × 37.9 × (200000 / 355) / 1000',
      hintEn: '0.086 × 37.9 × (200000 / 355) / 1000',
    },
  };

  // Step 16: Timber Structures (Ch. 12)
  const timberRes = evaluateTimberDesign({
    systemId: 'F1',
    stories: 2,
    panelHeightM: 2.8,
    panelWidthM: 2.4,
    panelCount: 6,
    studSpacingM: 0.6,
    sheathingType: 'osb',
    sheathingThicknessMm: 15,
    doubleSided: true,
    nailDiaMm: 2.8,
    edgeNailSpacingMm: 75,
    innerNailSpacingMm: 150,
    anchorSpacingM: 2.4,
    moisturePct: 14,
    floorAreaM2: 120,
    dd2: hazard.dd2,
    I: classification.I,
    dts: classification.dts,
    bysTimber: 7,
  });
  const step16: HandCalcSheetData = {
    step: 16,
    clause: 'Bölüm 12 · Denk. (12.1–12.4)',
    titleTr: 'Ahşap Panel Kesme Dayanımı V_pd & Hold-Down (El Hesabı)',
    titleEn: 'Timber Panel Shear Capacity V_pd & Hold-Down (Hand Calculation)',
    goalTr: 'F1 çift yüz OSB ahşap perdenin boyut katsayısını c_i, toplam kesme kapasitesini V_pd ve ankraj çekmesini D·T elle hesaplamak.',
    goalEn: 'Hand-calculate size factor c_i, total shear capacity V_pd, and amplified hold-down D·T for an F1 double-sided OSB wall.',
    givens: [
      { symbol: 'h \\times l_i', labelTr: 'Panel boyutu (6 adet)', labelEn: 'Panel size (6 panels)', value: '2.80 m × 2.40 m (n = 6)' },
      { symbol: 's / F_i', labelTr: 'Çivi aralığı / Tek çivi gücü', labelEn: 'Nail spacing / Single nail', value: `75 mm / ${f2(timberRes.fiNailKN)} kN (çift yüz)` },
      { symbol: '\\gamma_M / D', labelTr: 'OSB malzeme / Dayanım fazlalığı', labelEn: 'OSB material / Overstrength', value: '1.20 / 2.0' },
    ],
    lines: [
      {
        stepNo: 1,
        descTr: 'Panel boyut düzeltme katsayısı c_i (Denk. 12.3)',
        descEn: 'Panel size factor c_i (Eq. 12.3)',
        formulaTex: 'c_i = \\min\\left(1.0,\\; \\frac{2\\,l_i}{h}\\right)',
        calcTex: `\\min\\left(1.0,\\; \\frac{2 \\times 2.40}{2.80} = 1.71\\right)`,
        resultText: `c_i = ${f2(timberRes.ciSizeFactor)}`,
      },
      {
        stepNo: 2,
        descTr: 'Birim panel karakteristik ve toplam tasarım kesme dayanımı (Denk. 12.1–12.2)',
        descEn: 'Unit characteristic & total design shear capacity (Eq. 12.1–12.2)',
        formulaTex: 'v_p = 2\\cdot \\frac{F_i\\,c_i}{s}, \\quad V_{pd} = \\frac{v_p \\cdot l_i \\cdot n}{\\gamma_M}',
        calcTex: `v_p = 2\\times \\frac{${f2(timberRes.fiNailKN)}\\times 1.0}{0.075} = ${f1(timberRes.vpCharKNperM)} \\text{ kN/m},\\; V_{pd} = \\frac{${f1(timberRes.vpCharKNperM)}\\times 2.4\\times 6}{1.20}`,
        resultText: `V_{pd} = ${f1(timberRes.vpdDesignKN)} kN`,
      },
      {
        stepNo: 3,
        descTr: 'Hold-Down ankraj çekme kuvveti (Denk. 12.4 & §12.3.3d)',
        descEn: 'Hold-down uplift tension force (Eq. 12.4 & §12.3.3d)',
        formulaTex: 'T = v_d \\cdot h, \\quad T_{ankraj} = D \\cdot T',
        calcTex: `T = ${f1(timberRes.vdDemandPerM)} \\times 2.80 = ${f1(timberRes.holdDownForceT)} \\text{ kN} \\Rightarrow D\\cdot T = 2.0 \\times ${f1(timberRes.holdDownForceT)}`,
        resultText: `T_{ankraj} = ${f1(timberRes.holdDownAnchorDesignKN)} kN`,
      },
    ],
    practice: {
      promptTr: `Birim kesme dayanımı v_p = ${f1(timberRes.vpCharKNperM)} kN/m, panel genişliği l_i = 2.4 m, adet n = 6 ve γ_M = 1.20 için toplam V_pd = v_p·l_i·n / γ_M değerini hesaplayınız.`,
      promptEn: `Compute total shear capacity V_pd = v_p·l_i·n / γ_M for v_p = ${f1(timberRes.vpCharKNperM)} kN/m, l_i = 2.4 m, n = 6, γ_M = 1.20.`,
      unit: 'kN',
      expectedValue: timberRes.vpdDesignKN,
      tolerancePct: 3,
      hintTr: 'V_pd = (v_p × 2.4 × 6) / 1.20',
      hintEn: 'V_pd = (v_p × 2.4 × 6) / 1.20',
    },
  };

  return [
    step1,
    step2,
    step3,
    step4,
    step5,
    step6,
    step7,
    step8,
    step9,
    step10,
    step11,
    step12,
    step13,
    step14,
    step15,
    step16,
  ];
}
