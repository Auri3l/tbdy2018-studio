import { GRAVITY } from '../engine/constants';
import { computeChapter15Sampling, evaluateCoreSamples } from '../engine/damageAssessment';
import { evaluateSteelDesign } from '../engine/steelDesign';
import { evaluateTimberDesign } from '../engine/timberDesign';
import type { BuildingInput, TbdyCalculationResult } from '../engine/types';
import type { Lang } from '../i18n/translations';

export interface MicroOperation {
  id: string;
  tag: string;
  titleTr: string;
  titleEn: string;
  questionTr: string;
  questionEn: string;
  exampleSetupTr: string;
  exampleSetupEn: string;
  latexFormula: string;
  latexSubstitution: string;
  resultLabel: string;
  takeawayTr: string;
  takeawayEn: string;
}

export interface StepMicroLesson {
  step: number;
  hookTr: string;
  hookEn: string;
  operations: MicroOperation[];
}

const f0 = (n: number) => n.toFixed(0);
const f1 = (n: number) => n.toFixed(1);
const f2 = (n: number) => n.toFixed(2);
const f3 = (n: number) => n.toFixed(3);
const f4 = (n: number) => n.toFixed(4);

export function buildMicroLesson(
  step: number,
  result: TbdyCalculationResult,
  input: BuildingInput,
  lang: Lang
): StepMicroLesson {
  const isTr = lang === 'tr';
  const {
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

  switch (step) {
    case 1: {
      const fs = dd2.fs;
      const f1f = dd2.f1;
      return {
        step: 1,
        hookTr: `${location.name} konumunda ${input.soilClass} zemini için harita ivmelerinden tasarım ivmelerine 4 kısa adımda ulaşalım.`,
        hookEn: `Let’s turn map accelerations into design accelerations for ${location.name} on soil ${input.soilClass} in 4 small steps.`,
        operations: [
          {
            id: 'op-1-1',
            tag: 'TBDY §2.3.2 · Tablo 2.1',
            titleTr: 'Kısa Periyot Zemin Katsayısı (Fs)',
            titleEn: 'Short-Period Site Factor (Fs)',
            questionTr: `${input.soilClass} zemini kısa periyot deprem ivmesini kaç kat değiştirir?`,
            questionEn: `How much does soil ${input.soilClass} amplify short-period shaking?`,
            exampleSetupTr: `${location.name} için DD-2 kısa periyot harita ivmesi Ss = ${f3(dd2.ss)}. Tablo 2.1’de ${input.soilClass} sütunundan doğrusal enterpolasyon yapıyoruz.`,
            exampleSetupEn: `For ${location.name}, the DD-2 short-period map value is Ss = ${f3(dd2.ss)}. We linearly interpolate column ${input.soilClass} in Table 2.1.`,
            latexFormula: 'F_S = F_{S,1} + \\frac{S_S - S_{S,1}}{S_{S,2} - S_{S,1}}(F_{S,2} - F_{S,1})',
            latexSubstitution: fs.isClamped
              ? `S_S = ${f3(dd2.ss)} \\Rightarrow F_S = ${f3(fs.value)}`
              : `${f2(fs.lowerVal)} + \\frac{${f3(dd2.ss)} - ${f2(fs.lowerKey)}}{${f2(fs.upperKey)} - ${f2(fs.lowerKey)}}(${f2(fs.upperVal)} - ${f2(fs.lowerVal)}) = ${f3(fs.value)}`,
            resultLabel: `Fs = ${f3(fs.value)}`,
            takeawayTr:
              fs.value > 1
                ? `Zemin kaya ivmesini %${f0((fs.value - 1) * 100)} büyütüyor; yumuşak zeminlerde bu etki daha belirgindir.`
                : `Sert kaya/zemin ivmeyi büyütmüyor (${f3(fs.value)} kat), bu da yapıyı rahatlatır.`,
            takeawayEn:
              fs.value > 1
                ? `The soil amplifies rock shaking by ${f0((fs.value - 1) * 100)}%; softer soils amplify even more.`
                : `Stiff rock/soil does not amplify shaking (${f3(fs.value)}×), keeping demands lower.`,
          },
          {
            id: 'op-1-2',
            tag: 'TBDY Denk. (2.1)',
            titleTr: 'Kısa Periyot Tasarım İvmesi (SDS)',
            titleEn: 'Short-Period Design Acceleration (SDS)',
            questionTr: 'Zemin etkisinden sonra binanın hissedeceği en yüksek spektral ivme nedir?',
            questionEn: 'What is the peak plateau spectral acceleration after soil amplification?',
            exampleSetupTr: `Harita değeri Ss = ${f3(dd2.ss)} ile az önce bulduğumuz Fs = ${f3(fs.value)} katsayısını çarpıyoruz.`,
            exampleSetupEn: `We multiply map value Ss = ${f3(dd2.ss)} by the site factor Fs = ${f3(fs.value)} we just found.`,
            latexFormula: 'S_{DS} = S_S \\cdot F_S',
            latexSubstitution: `${f3(dd2.ss)} \\times ${f3(fs.value)} = ${f3(dd2.sds)}\\text{ g}`,
            resultLabel: `SDS = ${f3(dd2.sds)} g`,
            takeawayTr: `SDS = ${f3(dd2.sds)} g değeri hem spektrum platosunu hem de Deprem Tasarım Sınıfını (DTS) belirler.`,
            takeawayEn: `SDS = ${f3(dd2.sds)} g sets both the spectrum plateau and the Seismic Design Class (DTS).`,
          },
          {
            id: 'op-1-3',
            tag: 'TBDY §2.3.2 · Tablo 2.2',
            titleTr: '1.0 s Periyot Zemin Katsayısı (F1)',
            titleEn: '1.0 s Period Site Factor (F1)',
            questionTr: '1.0 saniyelik uzun dalgalarda zemin büyütmesi ne olur?',
            questionEn: 'How does the soil modify longer 1.0-second seismic waves?',
            exampleSetupTr: `Haritadan okunan 1.0 s ivmesi S1 = ${f3(dd2.s1)}. Tablo 2.2’de ${input.soilClass} için F1 değerini enterpole ediyoruz.`,
            exampleSetupEn: `The 1.0 s map value is S1 = ${f3(dd2.s1)}. We interpolate F1 for soil ${input.soilClass} in Table 2.2.`,
            latexFormula: 'F_1 = F_{1,1} + \\frac{S_1 - S_{1,1}}{S_{1,2} - S_{1,1}}(F_{1,2} - F_{1,1})',
            latexSubstitution: f1f.isClamped
              ? `S_1 = ${f3(dd2.s1)} \\Rightarrow F_1 = ${f3(f1f.value)}`
              : `${f2(f1f.lowerVal)} + \\frac{${f3(dd2.s1)} - ${f2(f1f.lowerKey)}}{${f2(f1f.upperKey)} - ${f2(f1f.lowerKey)}}(${f2(f1f.upperVal)} - ${f2(f1f.lowerVal)}) = ${f3(f1f.value)}`,
            resultLabel: `F1 = ${f3(f1f.value)}`,
            takeawayTr: 'Uzun periyotlu yapılarda zemin büyütmesi (F1) genellikle kısa periyot büyütmesinden (Fs) daha yüksektir.',
            takeawayEn: 'For taller, longer-period buildings, site amplification F1 is usually higher than Fs.',
          },
          {
            id: 'op-1-4',
            tag: 'TBDY Denk. (2.1)',
            titleTr: '1.0 s Tasarım İvmesi (SD1)',
            titleEn: '1.0 s Design Acceleration (SD1)',
            questionTr: 'Spektrumun azalan kolunu yöneten SD1 değeri kaç g çıkar?',
            questionEn: 'What is SD1, which controls the descending branch of the spectrum?',
            exampleSetupTr: `S1 = ${f3(dd2.s1)} değerini F1 = ${f3(f1f.value)} ile çarparak SD1’i buluyoruz.`,
            exampleSetupEn: `We multiply S1 = ${f3(dd2.s1)} by F1 = ${f3(f1f.value)} to obtain SD1.`,
            latexFormula: 'S_{D1} = S_1 \\cdot F_1',
            latexSubstitution: `${f3(dd2.s1)} \\times ${f3(f1f.value)} = ${f3(dd2.sd1)}\\text{ g}`,
            resultLabel: `SD1 = ${f3(dd2.sd1)} g`,
            takeawayTr: 'SD1 büyüdükçe spektrum platosu genişler ve yüksek binalara gelen deprem kuvveti artar.',
            takeawayEn: 'A larger SD1 widens the spectrum plateau and increases seismic forces on taller buildings.',
          },
        ],
      };
    }

    case 2: {
      const tp = seismicX.tpBaseShear;
      const rEff = seismicX.rEffective;
      const dFactor = classification.system.D;
      return {
        step: 2,
        hookTr: `SDS = ${f3(dd2.sds)} g ve SD1 = ${f3(dd2.sd1)} g ile binamızın periyodundaki (Tp = ${f3(tp)} s) tasarım ivmesini adım adım hesaplayalım.`,
        hookEn: `Using SDS = ${f3(dd2.sds)} g and SD1 = ${f3(dd2.sd1)} g, let’s compute the design acceleration at our building’s period (Tp = ${f3(tp)} s).`,
        operations: [
          {
            id: 'op-2-1',
            tag: 'TBDY Denk. (2.3)',
            titleTr: 'Spektrum Köşe Periyotları (TA ve TB)',
            titleEn: 'Spectrum Corner Periods (TA and TB)',
            questionTr: 'Maksimum ivme platosu hangi periyotlar arasında uzanır?',
            questionEn: 'Between which periods does the maximum acceleration plateau extend?',
            exampleSetupTr: `SD1 = ${f3(dd2.sd1)} g değerini SDS = ${f3(dd2.sds)} g’ye bölerek üst köşe TB’yi, bunun %20’sini alarak TA’yı buluyoruz.`,
            exampleSetupEn: `Dividing SD1 = ${f3(dd2.sd1)} g by SDS = ${f3(dd2.sds)} g gives TB, and 20% of TB gives TA.`,
            latexFormula: 'T_B = \\frac{S_{D1}}{S_{DS}}, \\quad T_A = 0.2\\,T_B',
            latexSubstitution: `T_B = \\frac{${f3(dd2.sd1)}}{${f3(dd2.sds)}} = ${f3(dd2.tb)}\\text{ s}, \\quad T_A = 0.2 \\times ${f3(dd2.tb)} = ${f3(dd2.ta)}\\text{ s}`,
            resultLabel: `TA = ${f3(dd2.ta)} s · TB = ${f3(dd2.tb)} s`,
            takeawayTr: `Periyodu ${f3(dd2.ta)}–${f3(dd2.tb)} s arasında kalan binalar tam plato ivmesine (SDS) maruz kalır.`,
            takeawayEn: `Buildings with periods between ${f3(dd2.ta)} s and ${f3(dd2.tb)} s experience the full plateau acceleration SDS.`,
          },
          {
            id: 'op-2-2',
            tag: 'TBDY Denk. (2.2)',
            titleTr: 'Elastik Spektral İvme Sae(Tp)',
            titleEn: 'Elastic Spectral Acceleration Sae(Tp)',
            questionTr: `Binamız hiç hasar görmeden elastik kalsaydı Tp = ${f3(tp)} s’de kaç g ivme görürdü?`,
            questionEn: `If the building stayed purely elastic, what acceleration would it feel at Tp = ${f3(tp)} s?`,
            exampleSetupTr:
              tp <= dd2.tb
                ? `Tp = ${f3(tp)} s ≤ TB = ${f3(dd2.tb)} s olduğu için bina plato bölgesindedir.`
                : `Tp = ${f3(tp)} s > TB = ${f3(dd2.tb)} s olduğu için bina azalan hiperbol kolundadır.`,
            exampleSetupEn:
              tp <= dd2.tb
                ? `Since Tp = ${f3(tp)} s ≤ TB = ${f3(dd2.tb)} s, the building sits on the flat plateau.`
                : `Since Tp = ${f3(tp)} s > TB = ${f3(dd2.tb)} s, the building sits on the descending branch.`,
            latexFormula:
              tp <= dd2.tb
                ? 'S_{ae}(T_p) = S_{DS}'
                : 'S_{ae}(T_p) = \\frac{S_{D1}}{T_p}',
            latexSubstitution:
              tp <= dd2.tb
                ? `S_{ae}(${f3(tp)}) = ${f3(seismicX.saeBaseShear)}\\text{ g}`
                : `\\frac{${f3(dd2.sd1)}}{${f3(tp)}} = ${f3(seismicX.saeBaseShear)}\\text{ g}`,
            resultLabel: `Sae = ${f3(seismicX.saeBaseShear)} g`,
            takeawayTr: 'Elastik ivme çok büyüktür; ekonomik tasarım için bunu süneklikle azaltacağız.',
            takeawayEn: 'Elastic demand is very large; next we reduce it using structural ductility.',
          },
          {
            id: 'op-2-3',
            tag: 'TBDY Denk. (4.1)',
            titleTr: 'Deprem Yükü Azaltma Katsayısı Ra(Tp)',
            titleEn: 'Seismic Load Reduction Factor Ra(Tp)',
            questionTr: `${classification.system.id} sisteminin sünekliği (R = ${f1(rEff)}) elastik yükü kaça böler?`,
            questionEn: `How much does system ${classification.system.id} (R = ${f1(rEff)}) divide the elastic force by?`,
            exampleSetupTr: `Sistem katsayıları R = ${f1(rEff)}, D = ${f1(dFactor)}, I = ${f1(classification.I)} ve Tp = ${f3(tp)} s için Ra(Tp) hesaplanır.`,
            exampleSetupEn: `With R = ${f1(rEff)}, D = ${f1(dFactor)}, I = ${f1(classification.I)}, and Tp = ${f3(tp)} s, we evaluate Ra(Tp).`,
            latexFormula:
              tp > dd2.tb
                ? 'R_a(T_p) = \\frac{R}{I}'
                : 'R_a(T_p) = D + \\left(\\frac{R}{I} - D\\right)\\frac{T_p}{T_B}',
            latexSubstitution:
              tp > dd2.tb
                ? `\\frac{${f1(rEff)}}{${f1(classification.I)}} = ${f3(seismicX.raBaseShear)}`
                : `${f1(dFactor)} + \\left(\\frac{${f1(rEff)}}{${f1(classification.I)}} - ${f1(dFactor)}\\right)\\frac{${f3(tp)}}{${f3(dd2.tb)}} = ${f3(seismicX.raBaseShear)}`,
            resultLabel: `Ra = ${f3(seismicX.raBaseShear)}`,
            takeawayTr: 'Kısa periyotlarda (Tp ≤ TB) süneklik tam çalışmadığı için Ra otomatik olarak düşürülür.',
            takeawayEn: 'At short periods (Tp ≤ TB), ductility is less effective so Ra is tapered down toward D.',
          },
          {
            id: 'op-2-4',
            tag: 'TBDY Denk. (4.8)',
            titleTr: 'Azaltılmış Tasarım İvmesi SaR(Tp)',
            titleEn: 'Reduced Design Acceleration SaR(Tp)',
            questionTr: 'Hesaplarda kullanacağımız nihai yatay tasarım ivmesi kaç g olur?',
            questionEn: 'What is the final reduced horizontal design acceleration in g?',
            exampleSetupTr: `Elastik ivme Sae = ${f3(seismicX.saeBaseShear)} g değerini azaltma katsayısı Ra = ${f3(seismicX.raBaseShear)} ile bölüyoruz.`,
            exampleSetupEn: `We divide elastic acceleration Sae = ${f3(seismicX.saeBaseShear)} g by reduction factor Ra = ${f3(seismicX.raBaseShear)}.`,
            latexFormula: 'S_{aR}(T_p) = \\frac{S_{ae}(T_p)}{R_a(T_p)}',
            latexSubstitution: `\\frac{${f3(seismicX.saeBaseShear)}}{${f3(seismicX.raBaseShear)}} = ${f4(seismicX.saRBaseShear)}\\text{ g}`,
            resultLabel: `SaR = ${f4(seismicX.saRBaseShear)} g`,
            takeawayTr: `Bina ağırlığının yaklaşık %${f1(seismicX.saRBaseShear * 100)}’i kadar yatay deprem kuvvetine göre boyutlandırılacaktır.`,
            takeawayEn: `The structure will be designed for roughly ${f1(seismicX.saRBaseShear * 100)}% of its weight as lateral seismic force.`,
          },
        ],
      };
    }

    case 3: {
      const okBys = classification.bys >= classification.system.minBys;
      return {
        step: 3,
        hookTr: `${input.stories} katlı ve BKS ${classification.bks} sınıfındaki binamızın DTS, BYS ve taşıyıcı sistem uygunluğunu tek tek kontrol edelim.`,
        hookEn: `Let’s determine DTS, BYS, and structural system eligibility for our ${input.stories}-story BKS ${classification.bks} building.`,
        operations: [
          {
            id: 'op-3-1',
            tag: 'TBDY §3.3',
            titleTr: 'Toplam Bina Yüksekliği (HN)',
            titleEn: 'Total Building Height (HN)',
            questionTr: 'Zemin ve normal kat yüksekliklerinden toplam yükseklik HN nasıl hesaplanır?',
            questionEn: 'How do we sum ground and typical story heights to get HN?',
            exampleSetupTr: `Zemin kat h1 = ${f2(input.h1)} m, üstteki ${input.stories - 1} normal kat htip = ${f2(input.hTyp)} m yüksekliğindedir.`,
            exampleSetupEn: `The ground story is h1 = ${f2(input.h1)} m and the remaining ${input.stories - 1} typical stories are ${f2(input.hTyp)} m each.`,
            latexFormula: 'H_N = h_1 + (N - 1) \\cdot h_{\\text{tip}}',
            latexSubstitution: `${f2(input.h1)} + (${input.stories} - 1) \\times ${f2(input.hTyp)} = ${f2(classification.hn)}\\text{ m}`,
            resultLabel: `HN = ${f2(classification.hn)} m`,
            takeawayTr: 'HN değeri hem Bina Yükseklik Sınıfını (BYS) hem de ampirik periyodu doğrudan belirler.',
            takeawayEn: 'HN directly governs both the Building Height Class (BYS) and the empirical period.',
          },
          {
            id: 'op-3-2',
            tag: 'TBDY Tablo 3.1–3.2',
            titleTr: 'Önem Katsayısı (I) ve DTS Sınıfı',
            titleEn: 'Importance Factor (I) & DTS Class',
            questionTr: `BKS = ${classification.bks} ve SDS = ${f3(dd2.sds)} g ikilisi hangi DTS sınıfını verir?`,
            questionEn: `Which Seismic Design Class (DTS) results from BKS = ${classification.bks} and SDS = ${f3(dd2.sds)} g?`,
            exampleSetupTr: `Tablo 3.1’den BKS ${classification.bks} için I = ${f1(classification.I)} alınır; Tablo 3.2’de SDS = ${f3(dd2.sds)} g satırı kesiştirilir.`,
            exampleSetupEn: `Table 3.1 gives I = ${f1(classification.I)} for BKS ${classification.bks}; intersecting with SDS = ${f3(dd2.sds)} g in Table 3.2 gives DTS.`,
            latexFormula: '(\\text{BKS},\\; S_{DS}) \\xrightarrow{\\text{Tablo 3.2}} \\text{DTS}',
            latexSubstitution: `(\\text{BKS } ${classification.bks},\\; S_{DS} = ${f3(dd2.sds)}) \\Rightarrow I = ${f1(classification.I)},\\; \\text{DTS} = ${classification.dts}`,
            resultLabel: `I = ${f1(classification.I)} · DTS = ${classification.dts}`,
            takeawayTr: `DTS = ${classification.dts} sınıfı yönetmelikte hangi süneklik ve analiz kurallarının zorunlu olduğunu belirler.`,
            takeawayEn: `DTS = ${classification.dts} dictates which ductility rules and analysis methods are mandatory.`,
          },
          {
            id: 'op-3-3',
            tag: 'TBDY Tablo 3.3',
            titleTr: 'Bina Yükseklik Sınıfı (BYS)',
            titleEn: 'Building Height Class (BYS)',
            questionTr: `HN = ${f2(classification.hn)} m yüksekliği DTS = ${classification.dts} için hangi BYS bandına girer?`,
            questionEn: `Which BYS band does HN = ${f2(classification.hn)} m fall into for DTS = ${classification.dts}?`,
            exampleSetupTr: `Tablo 3.3’te DTS = ${classification.dts} sütununda HN = ${f2(classification.hn)} m değerinin karşılığını okuyoruz.`,
            exampleSetupEn: `We look up HN = ${f2(classification.hn)} m in the DTS = ${classification.dts} column of Table 3.3.`,
            latexFormula: '(H_N,\\; \\text{DTS}) \\xrightarrow{\\text{Tablo 3.3}} \\text{BYS}',
            latexSubstitution: `(H_N = ${f2(classification.hn)}\\text{ m},\\; \\text{DTS} = ${classification.dts}) \\Rightarrow \\text{BYS} = ${classification.bys}`,
            resultLabel: `BYS = ${classification.bys}`,
            takeawayTr: 'BYS numarası küçüldükçe (1’e yaklaştıkça) bina daha yüksek sayılır ve kurallar sıkılaşır.',
            takeawayEn: 'Lower BYS numbers (closer to 1) represent taller buildings with stricter code rules.',
          },
          {
            id: 'op-3-4',
            tag: 'TBDY Tablo 4.1',
            titleTr: 'Taşıyıcı Sistem Uygunluğu (R, D, BYSmin)',
            titleEn: 'Structural System Check (R, D, BYSmin)',
            questionTr: `Seçilen ${classification.system.id} sistemi bu yükseklikte (BYS ${classification.bys}) kullanılabilir mi?`,
            questionEn: `Is the selected ${classification.system.id} system permitted at BYS ${classification.bys}?`,
            exampleSetupTr: `Tablo 4.1’e göre ${classification.system.id} için R = ${f1(classification.system.R)}, D = ${f1(classification.system.D)} ve izin verilen en küçük BYS = ${classification.system.minBys}.`,
            exampleSetupEn: `Table 4.1 assigns R = ${f1(classification.system.R)}, D = ${f1(classification.system.D)}, and minimum allowed BYS = ${classification.system.minBys} to ${classification.system.id}.`,
            latexFormula: '\\text{BYS} \\ge \\text{BYS}_{\\min}',
            latexSubstitution: `${classification.bys} ${okBys ? '\\ge' : '<'} ${classification.system.minBys}`,
            resultLabel: okBys
              ? isTr
                ? `BYS ${classification.bys} ≥ ${classification.system.minBys} (UYGUN)`
                : `BYS ${classification.bys} ≥ ${classification.system.minBys} (PASS)`
              : isTr
                ? `BYS ${classification.bys} < ${classification.system.minBys} (SINIR AŞILDI)`
                : `BYS ${classification.bys} < ${classification.system.minBys} (FAIL)`,
            takeawayTr: okBys
              ? `${classification.system.id} sistemi bu yükseklik için yönetmeliğe uygundur.`
              : `Bina bu sistem için çok yüksek; perde eklemek veya daha yüksek süneklikli sisteme geçmek gerekir.`,
            takeawayEn: okBys
              ? `System ${classification.system.id} is code-compliant for this height.`
              : `The building exceeds the height limit for this system; add shear walls or upgrade ductility.`,
          },
        ],
      };
    }

    case 4: {
      const lx = input.baysX * input.bayLenX;
      const ly = input.baysY * input.bayLenY;
      const s0 = massStiffness.stories[0];
      const g1 = s0 ? s0.wi - s0.livePartW - s0.snowPartW : 0;
      const q1 = s0 && massStiffness.nLive > 0 ? s0.livePartW / massStiffness.nLive : 0;
      return {
        step: 4,
        hookTr: `Deprem kuvveti doğrudan kütleyle orantılıdır; şimdi kat ağırlığını, toplam kütleyi ve çatlamış rijitliği adım adım kuralım.`,
        hookEn: `Seismic force is proportional to mass; let’s build story weight, total mass, and cracked stiffness one piece at a time.`,
        operations: [
          {
            id: 'op-4-1',
            tag: 'TBDY §4.5.9',
            titleTr: 'Kat Brüt Alanı (Akat)',
            titleEn: 'Gross Floor Area (Afloor)',
            questionTr: 'Tek bir katın plan alanı kaç metrekaredir?',
            questionEn: 'What is the plan area of a single floor?',
            exampleSetupTr: `X yönünde ${input.baysX}×${f1(input.bayLenX)} = ${f1(lx)} m, Y yönünde ${input.baysY}×${f1(input.bayLenY)} = ${f1(ly)} m açıklık var.`,
            exampleSetupEn: `The plan spans ${input.baysX}×${f1(input.bayLenX)} = ${f1(lx)} m in X and ${input.baysY}×${f1(input.bayLenY)} = ${f1(ly)} m in Y.`,
            latexFormula: 'A_{\\text{kat}} = L_x \\cdot L_y',
            latexSubstitution: `${f1(lx)} \\times ${f1(ly)} = ${f1(massStiffness.floorArea)}\\text{ m}^2`,
            resultLabel: `Akat = ${f1(massStiffness.floorArea)} m²`,
            takeawayTr: 'Döşeme öz ağırlığı, kaplama ve hareketli yüklerin tamamı bu alan üzerinden toplanır.',
            takeawayEn: 'Slab self-weight, superimposed dead load, and live load all scale directly with this floor area.',
          },
          {
            id: 'op-4-2',
            tag: 'TBDY Denk. (4.11)',
            titleTr: '1. Kat Deprem Ağırlığı (w1)',
            titleEn: '1st-Story Seismic Weight (w1)',
            questionTr: 'Sabit ve hareketli yükler tek bir katta nasıl birleştirilir?',
            questionEn: 'How are dead and live loads combined into seismic weight on one floor?',
            exampleSetupTr: `1. katta sabit yükler G1 = ${f0(g1)} kN, hareketli yük Q1 = ${f0(q1)} kN ve katılım katsayısı n = ${f2(massStiffness.nLive)} (Tablo 4.3).`,
            exampleSetupEn: `On story 1, dead load is G1 = ${f0(g1)} kN, live load is Q1 = ${f0(q1)} kN, and participation factor is n = ${f2(massStiffness.nLive)} (Table 4.3).`,
            latexFormula: 'w_1 = G_1 + n \\cdot Q_1',
            latexSubstitution: `${f0(g1)} + ${f2(massStiffness.nLive)} \\times ${f0(q1)} = ${f0(s0?.wi ?? 0)}\\text{ kN}`,
            resultLabel: `w1 = ${f0(s0?.wi ?? 0)} kN`,
            takeawayTr: 'Deprem anında hareketli yüklerin tamamı binada bulunmadığından Q yalnızca n katsayısıyla dahil edilir.',
            takeawayEn: 'Because full live load is unlikely during an earthquake, only fraction n of Q is included.',
          },
          {
            id: 'op-4-3',
            tag: 'TBDY §4.5.9',
            titleTr: 'Toplam Bina Kütlesi (mt)',
            titleEn: 'Total Building Mass (mt)',
            questionTr: 'Tüm kat ağırlıkları toplandığında binanın deprem kütlesi kaç ton olur?',
            questionEn: 'What is the total seismic mass in tonnes across all stories?',
            exampleSetupTr: `${input.stories} katın toplam deprem ağırlığı W = ${f0(massStiffness.totalWeight)} kN; bunu g = 9.81 m/s²’ye bölüyoruz.`,
            exampleSetupEn: `All ${input.stories} stories sum to W = ${f0(massStiffness.totalWeight)} kN; we divide by g = 9.81 m/s².`,
            latexFormula: 'm_t = \\frac{W}{g} = \\frac{\\sum_{i=1}^{N} w_i}{9.81}',
            latexSubstitution: `\\frac{${f0(massStiffness.totalWeight)}}{9.81} = ${f1(massStiffness.totalMass)}\\text{ t}`,
            resultLabel: `mt = ${f1(massStiffness.totalMass)} t`,
            takeawayTr: 'Bu kütle hem doğal periyot (Rayleigh) hem de taban kesme kuvveti hesabının temel girdisidir.',
            takeawayEn: 'This mass drives both the natural period calculation and the total base shear.',
          },
          {
            id: 'op-4-4',
            tag: 'TS 500 · Tablo 4.2',
            titleTr: 'Beton Elastisite Modülü (Ec) ve Çatlamış Rijitlik',
            titleEn: 'Concrete Modulus (Ec) & Cracked Stiffness',
            questionTr: `${input.concreteGrade} betonunun elastisite modülü ve çatlamış kesit çarpanları nedir?`,
            questionEn: `What is the elastic modulus of ${input.concreteGrade} concrete and how are sections softened?`,
            exampleSetupTr: `Seçili beton ${input.concreteGrade} (fck = ${massStiffness.fck} MPa). Depremde çatlama nedeniyle kolonlarda 0.70, kirişlerde 0.35 çarpanı uygulanır.`,
            exampleSetupEn: `Selected grade is ${input.concreteGrade} (fck = ${massStiffness.fck} MPa). Cracking reduces EI to 0.70 for columns and 0.35 for beams.`,
            latexFormula: 'E_c = 3250\\sqrt{f_{ck}} + 14000',
            latexSubstitution: `3250\\sqrt{${massStiffness.fck}} + 14000 = ${f0(massStiffness.EcMPa)}\\text{ MPa}`,
            resultLabel: `Ec = ${f0(massStiffness.EcMPa)} MPa`,
            takeawayTr: 'Çatlamış kesit rijitliği kullanılmazsa bina olduğundan rijit görünür ve ötelemeler hatalı düşük çıkar.',
            takeawayEn: 'Ignoring cracked stiffness makes the building look artificially stiff and underestimates drift.',
          },
        ],
      };
    }

    case 5: {
      let sumMdf2 = 0;
      let sumFdf = 0;
      for (const row of seismicX.storyRows) {
        sumMdf2 += row.mi * row.df * row.df;
        sumFdf += row.mi * GRAVITY * row.df;
      }
      return {
        step: 5,
        hookTr: `Binamızın X yönünde bir tam salınımı kaç saniye sürer? Ampirik sınır ile Rayleigh periyodunu 4 küçük işlemde karşılaştıralım.`,
        hookEn: `How long does one full sway cycle take in X? Let’s compare the empirical cap and Rayleigh period in 4 small operations.`,
        operations: [
          {
            id: 'op-5-1',
            tag: 'TBDY Denk. (4.27)',
            titleTr: 'Ampirik Doğal Periyot (TpA)',
            titleEn: 'Empirical Fundamental Period (TpA)',
            questionTr: 'Yalnızca bina yüksekliğine bakarak kaba periyot tahmini nasıl yapılır?',
            questionEn: 'How do we estimate the period from building height alone?',
            exampleSetupTr: `Taşıyıcı sistem katsayısı Ct = ${f3(seismicX.ct)} ve toplam yükseklik HN = ${f2(classification.hn)} m.`,
            exampleSetupEn: `With system coefficient Ct = ${f3(seismicX.ct)} and height HN = ${f2(classification.hn)} m, we apply Eq. (4.27).`,
            latexFormula: 'T_{pA} = C_t \\cdot H_N^{0.75}',
            latexSubstitution: `${f3(seismicX.ct)} \\times ${f2(classification.hn)}^{0.75} = ${f3(seismicX.tpEmpirical)}\\text{ s}`,
            resultLabel: `TpA = ${f3(seismicX.tpEmpirical)} s`,
            takeawayTr: 'Ampirik formül, modellemede unutulan bölme duvarı gibi rijitlik etkilerine karşı bir referans sunar.',
            takeawayEn: 'The empirical estimate provides a sanity baseline against overly flexible analytical models.',
          },
          {
            id: 'op-5-2',
            tag: 'TBDY §4.7.3.2',
            titleTr: 'Periyot Üst Sınırı (1.4·TpA)',
            titleEn: 'Upper Period Cap (1.4·TpA)',
            questionTr: 'Eşdeğer deprem yükü yönteminde izin verilen en büyük periyot kaç saniyedir?',
            questionEn: 'What is the maximum period allowed for base shear calculation?',
            exampleSetupTr: `Ampirik periyot TpA = ${f3(seismicX.tpEmpirical)} s değerini yönetmelik çarpanı 1.4 ile çarpıyoruz.`,
            exampleSetupEn: `We multiply the empirical period TpA = ${f3(seismicX.tpEmpirical)} s by the code factor 1.4.`,
            latexFormula: 'T_{p,\\max} = 1.4 \\cdot T_{pA}',
            latexSubstitution: `1.4 \\times ${f3(seismicX.tpEmpirical)} = ${f3(seismicX.tpLimit)}\\text{ s}`,
            resultLabel: `1.4·TpA = ${f3(seismicX.tpLimit)} s`,
            takeawayTr: 'Bu sınır, periyodu yapay biçimde büyüterek deprem kuvvetini düşürmeyi engeller.',
            takeawayEn: 'This cap prevents artificially inflating the period to reduce design seismic forces.',
          },
          {
            id: 'op-5-3',
            tag: 'TBDY Denk. (4.26)',
            titleTr: 'Rayleigh Yöntemi ile Hakim Periyot (Tp)',
            titleEn: 'Rayleigh Fundamental Period (Tp)',
            questionTr: 'Kat kütleleri ve fiktif deplasmanlardan mekanik periyot nasıl bulunur?',
            questionEn: 'How does Rayleigh’s method compute the mechanical period from mass and deflections?',
            exampleSetupTr: `Katlara fiktif yükler etkitildiğinde Σ(mi·dfi²) = ${f4(sumMdf2)} ve Σ(Ffi·dfi) = ${f2(sumFdf)} elde edildi.`,
            exampleSetupEn: `Applying fictitious lateral loads yields Σ(mi·dfi²) = ${f4(sumMdf2)} and Σ(Ffi·dfi) = ${f2(sumFdf)}.`,
            latexFormula: 'T_p = 2\\pi \\sqrt{\\frac{\\sum m_i d_{fi}^2}{\\sum F_{fi} d_{fi}}}',
            latexSubstitution: `2\\pi \\sqrt{\\frac{${f4(sumMdf2)}}{${f2(sumFdf)}}} = ${f3(seismicX.tpRayleigh)}\\text{ s}`,
            resultLabel: `Tp = ${f3(seismicX.tpRayleigh)} s`,
            takeawayTr: 'Rayleigh periyodu binanın gerçek kolon/perde rijitliğini ve kat kütle dağılımını doğrudan yansıtır.',
            takeawayEn: 'Rayleigh’s period directly reflects your actual column/wall stiffness and mass distribution.',
          },
          {
            id: 'op-5-4',
            tag: 'TBDY §4.7.3.2',
            titleTr: 'Taban Kesmeye Esas Periyot (Tp,esas)',
            titleEn: 'Governing Base-Shear Period',
            questionTr: 'Taban kesme hesabında Rayleigh mi yoksa 1.4·TpA sınırı mı geçerli olur?',
            questionEn: 'Which value governs base shear: Rayleigh Tp or the 1.4·TpA cap?',
            exampleSetupTr: `Rayleigh periyodu ${f3(seismicX.tpRayleigh)} s ile üst sınır ${f3(seismicX.tpLimit)} s değerinin küçüğünü alıyoruz.`,
            exampleSetupEn: `We take the minimum of Rayleigh period ${f3(seismicX.tpRayleigh)} s and cap ${f3(seismicX.tpLimit)} s.`,
            latexFormula: 'T_{p,\\text{esas}} = \\min(T_p,\\; 1.4\\,T_{pA})',
            latexSubstitution: `\\min(${f3(seismicX.tpRayleigh)},\\; ${f3(seismicX.tpLimit)}) = ${f3(seismicX.tpBaseShear)}\\text{ s}`,
            resultLabel: `Tp,esas = ${f3(seismicX.tpBaseShear)} s`,
            takeawayTr: seismicX.isPeriodCapped
              ? '1.4·TpA üst sınırı devreye girdi; öteleme kontrolünde ise sınırsız Rayleigh periyodu kullanılacak.'
              : 'Rayleigh periyodu sınırın altında kaldığı için doğrudan kendi değeriyle devam ediyoruz.',
            takeawayEn: seismicX.isPeriodCapped
              ? 'The 1.4·TpA cap controls base shear; drift checks will still use the uncapped Rayleigh period.'
              : 'Rayleigh Tp stays below the cap, so it governs directly without truncation.',
          },
        ],
      };
    }

    case 6: {
      const topRow = seismicX.storyRows[seismicX.storyRows.length - 1];
      return {
        step: 6,
        hookTr: `Binamızın tabanına etkiyen toplam deprem kesmesini (VtE) bulup katlara ve perdelere nasıl dağıldığını 4 işlemde görelim.`,
        hookEn: `Let’s compute total base shear (VtE) and trace how it distributes to the roof and shear walls in 4 steps.`,
        operations: [
          {
            id: 'op-6-1',
            tag: 'TBDY Denk. (4.19)',
            titleTr: 'Toplam Taban Kesme Kuvveti (VtE)',
            titleEn: 'Total Equivalent Base Shear (VtE)',
            questionTr: 'Hesaplanan kesme kuvveti mi yoksa 0.04 minimum sınırı mı geçerli?',
            questionEn: 'Does the calculated shear or the 0.04 minimum floor govern?',
            exampleSetupTr: `mt = ${f1(massStiffness.totalMass)} t, SaR = ${f4(seismicX.saRBaseShear)} g için hesaplanan kuvvet ${f0(seismicX.vteCalc)} kN, alt sınır ${f0(seismicX.vteMin)} kN.`,
            exampleSetupEn: `With mt = ${f1(massStiffness.totalMass)} t and SaR = ${f4(seismicX.saRBaseShear)} g, calculated shear is ${f0(seismicX.vteCalc)} kN vs. floor ${f0(seismicX.vteMin)} kN.`,
            latexFormula: 'V_{tE} = \\max\\left(m_t S_{aR}(T_p) g,\\; 0.04\\,m_t I S_{DS} g\\right)',
            latexSubstitution: `\\max(${f0(seismicX.vteCalc)},\\; ${f0(seismicX.vteMin)}) = ${f0(seismicX.vte)}\\text{ kN}`,
            resultLabel: `VtE = ${f0(seismicX.vte)} kN`,
            takeawayTr: seismicX.minBaseShearControls
              ? 'Minimum taban kesme sınırı (0.04) devreye girerek güvenlik tabanını korudu.'
              : 'Spektral hesap kuvveti alt sınırın üzerinde çıktığı için doğrudan tasarım kuvveti oldu.',
            takeawayEn: seismicX.minBaseShearControls
              ? 'The 0.04 minimum base shear floor governs to guarantee a baseline safety margin.'
              : 'The spectral shear exceeds the minimum floor and directly governs the design.',
          },
          {
            id: 'op-6-2',
            tag: 'TBDY Denk. (4.21)',
            titleTr: 'Tepe Kat Ek Kuvveti (ΔFNE)',
            titleEn: 'Additional Top-Story Force (ΔFNE)',
            questionTr: 'Yüksek modların üst katlardaki kamçı etkisini hangi ek kuvvet temsil eder?',
            questionEn: 'What extra top-story force accounts for higher-mode whip effects?',
            exampleSetupTr: `Kat sayısı N = ${input.stories} ve toplam taban kesme VtE = ${f0(seismicX.vte)} kN değerini Denk. (4.21)’e koyuyoruz.`,
            exampleSetupEn: `We substitute N = ${input.stories} stories and VtE = ${f0(seismicX.vte)} kN into Eq. (4.21).`,
            latexFormula: '\\Delta F_{NE} = 0.0075 \\cdot N \\cdot V_{tE}',
            latexSubstitution: `0.0075 \\times ${input.stories} \\times ${f0(seismicX.vte)} = ${f1(seismicX.deltaFNE)}\\text{ kN}`,
            resultLabel: `ΔFNE = ${f1(seismicX.deltaFNE)} kN`,
            takeawayTr: `Taban kesmenin %${f1(0.75 * input.stories)}’i doğrudan çatıya eklenir; kalanı üçgen dağılımla katlara paylaştırılır.`,
            takeawayEn: `${f1(0.75 * input.stories)}% of base shear goes directly to the roof; the remainder distributes proportionally to m·H.`,
          },
          {
            id: 'op-6-3',
            tag: 'TBDY Denk. (4.22)',
            titleTr: 'Çatı Katı Toplam Yatay Kuvveti (FNE)',
            titleEn: 'Total Roof Lateral Force (FNE)',
            questionTr: `En üst (${input.stories}.) kata etkiyen toplam yatay deprem kuvveti ne kadardır?`,
            questionEn: `What is the total lateral seismic force acting at the roof (story ${input.stories})?`,
            exampleSetupTr: `ΔFNE = ${f1(seismicX.deltaFNE)} kN ek kuvvetine, kalan (VtE − ΔFNE) yükünün çatı katı payını ekliyoruz.`,
            exampleSetupEn: `We add the roof’s m·H share of (VtE − ΔFNE) to ΔFNE = ${f1(seismicX.deltaFNE)} kN.`,
            latexFormula: 'F_{NE} = \\Delta F_{NE} + (V_{tE} - \\Delta F_{NE})\\frac{m_N H_N}{\\sum m_j H_j}',
            latexSubstitution: `${f1(seismicX.deltaFNE)} + (${f0(seismicX.vte)} - ${f1(seismicX.deltaFNE)})\\frac{m_N H_N}{\\sum m_j H_j} = ${f1(topRow?.Fi ?? 0)}\\text{ kN}`,
            resultLabel: `FNE = ${f1(topRow?.Fi ?? 0)} kN`,
            takeawayTr: 'En büyük yatay kuvvet çatıya etkir; ancak en büyük kat kesmesi tüm kuvvetlerin biriktiği 1. kattadır.',
            takeawayEn: 'The roof sees the largest single-story force, while story 1 carries the cumulative shear of all floors.',
          },
          {
            id: 'op-6-4',
            tag: 'TBDY §4.3.4.5',
            titleTr: 'Perde Devrilme Momenti Payı (αM)',
            titleEn: 'Shear Wall Overturning Share (αM)',
            questionTr: 'Toplam devrilme momentinin yüzde kaçını perdeler karşılıyor?',
            questionEn: 'What fraction of the total overturning moment is resisted by shear walls?',
            exampleSetupTr: `Perdelerin taban devrilme momenti ΣMDEV = ${f0(seismicX.mDevTotal)} kNm, binanın toplam momenti M0 = ${f0(seismicX.m0)} kNm.`,
            exampleSetupEn: `Walls resist ΣMDEV = ${f0(seismicX.mDevTotal)} kNm out of total base overturning moment M0 = ${f0(seismicX.m0)} kNm.`,
            latexFormula: '\\alpha_M = \\frac{\\sum M_{\\text{DEV}}}{M_0}',
            latexSubstitution: `\\frac{${f0(seismicX.mDevTotal)}}{${f0(seismicX.m0)}} = ${f2(seismicX.wallOverturningRatio)}`,
            resultLabel: `αM = ${f0(seismicX.wallOverturningRatio * 100)}%`,
            takeawayTr: 'Perdeli-çerçeveli sistemlerde (A15 gibi) yüksek R katsayısı için perdelerin yeterli moment payı (≥ 0.40) alması gerekir.',
            takeawayEn: 'Dual wall-frame systems require walls to carry enough overturning moment (typically ≥ 0.40) to earn full R.',
          },
        ],
      };
    }

    case 7: {
      const r0 = irregularities.rows[0];
      const r1 = irregularities.rows[1];
      const etaB = r0?.etaB_X ?? 1.0;
      const dbi = r0?.dbi_X ?? 1.0;
      const ae1 = r0?.aeX ?? 1.0;
      const ae2 = r1?.aeX ?? ae1;
      const etaC = r0?.etaC_X ?? 1.0;
      const etaK = r0?.etaK_X ?? 1.0;
      return {
        step: 7,
        hookTr: `Planda burulma (A1) ve düşeyde zayıf/yumuşak kat (B1–B2) risklerini binamızın 1. kat değerleriyle tek tek test edelim.`,
        hookEn: `Let’s test plan torsion (A1) and vertical weak/soft story risks (B1–B2) one check at a time using story 1 data.`,
        operations: [
          {
            id: 'op-7-1',
            tag: 'TBDY Tablo 3.6 (A1)',
            titleTr: 'A1 Burulma Düzensizliği Katsayısı (ηbi)',
            titleEn: 'A1 Torsional Irregularity Factor (ηbi)',
            questionTr: 'Katın en çok ötelenen ucu, ortalama ötelemenin 1.2 katını aşıyor mu?',
            questionEn: 'Does the maximum edge drift exceed 1.2 times the average story drift?',
            exampleSetupTr: `1. kat X doğrultusunda hesaplanan burulma katsayısı ηb1 = ${f3(etaB)} (tüm katlarda maks: ${f3(irregularities.maxEtaB)}).`,
            exampleSetupEn: `In X on story 1, the torsion factor is ηb1 = ${f3(etaB)} (building max: ${f3(irregularities.maxEtaB)}).`,
            latexFormula: '\\eta_{bi} = \\frac{(\\Delta_i)_{\\max}}{(\\Delta_i)_{\\text{ort}}} \\le 1.20',
            latexSubstitution: `\\eta_{b1,X} = ${f3(etaB)} ${etaB <= 1.2 ? '\\le' : '>'} 1.20`,
            resultLabel: `ηb,max = ${f3(irregularities.maxEtaB)}`,
            takeawayTr:
              irregularities.maxEtaB > 1.2
                ? 'A1 burulma düzensizliği var; perdeleri daha simetrik yerleştirmek burulmayı hızla azaltır.'
                : 'Burulma sınırı içinde; bina depremde dönmeden düzenli öteleme yapıyor.',
            takeawayEn:
              irregularities.maxEtaB > 1.2
                ? 'A1 torsional irregularity is triggered; symmetric wall placement quickly reduces twist.'
                : 'Within the torsion limit; the floor translates cleanly without excessive twist.',
          },
          {
            id: 'op-7-2',
            tag: 'TBDY Denk. (4.29)',
            titleTr: 'Ek Dışmerkezlik Büyütme Katsayısı (Dbi)',
            titleEn: 'Accidental Eccentricity Amplifier (Dbi)',
            questionTr: 'Burulma varsa %5 ek dışmerkezlik kaç kat büyütülür?',
            questionEn: 'If torsion exists, by how much must the 5% accidental eccentricity be amplified?',
            exampleSetupTr: `ηb1 = ${f3(etaB)} değerini Denk. (4.29)’da kontrol ederek büyütme çarpanı Dbi’yi hesaplıyoruz.`,
            exampleSetupEn: `We substitute ηb1 = ${f3(etaB)} into Eq. (4.29) to get the eccentricity amplifier Dbi.`,
            latexFormula: 'D_{bi} = \\left(\\frac{\\eta_{bi}}{1.2}\\right)^2 \\quad (\\eta_{bi} > 1.2)',
            latexSubstitution:
              etaB > 1.2
                ? `\\left(\\frac{${f3(etaB)}}{1.2}\\right)^2 = ${f3(dbi)}`
                : `\\eta_{b1} = ${f3(etaB)} \\le 1.2 \\Rightarrow D_{b1} = 1.000`,
            resultLabel: `Dbi = ${f3(dbi)}`,
            takeawayTr: 'Dbi > 1.0 olması analizde daha büyük burulma momenti üretir ve köşe kolon kesmelerini artırır.',
            takeawayEn: 'Dbi > 1.0 increases applied torsion in analysis, raising shear demand on perimeter columns.',
          },
          {
            id: 'op-7-3',
            tag: 'TBDY Tablo 3.6 (B1)',
            titleTr: 'B1 Zayıf Kat Oranı (ηci)',
            titleEn: 'B1 Weak Story Ratio (ηci)',
            questionTr: 'Zemin katın etkin kesme alanı üst katın %80’inin altına düşüyor mu?',
            questionEn: 'Does the ground floor’s effective shear area drop below 80% of the story above?',
            exampleSetupTr: `1. kat etkin kesme alanı Ae1 = ${f2(ae1)} m², 2. kat Ae2 = ${f2(ae2)} m² (duvar oranı farkı dahil).`,
            exampleSetupEn: `Effective shear area is Ae1 = ${f2(ae1)} m² on story 1 vs. Ae2 = ${f2(ae2)} m² on story 2.`,
            latexFormula: '\\eta_{ci} = \\frac{(\\sum A_e)_i}{(\\sum A_e)_{i+1}} \\ge 0.80',
            latexSubstitution: `\\frac{${f2(ae1)}}{${f2(ae2)}} = ${f3(etaC)}`,
            resultLabel: `ηc,min = ${f3(irregularities.minEtaC)}`,
            takeawayTr:
              irregularities.minEtaC < 0.8
                ? 'Zayıf kat tespit edildi (ηc < 0.80); TBDY bu durumda R katsayısını 1.25·ηc ile düşürür.'
                : 'Zayıf kat yok; zemin kat ile üst katların kesme dayanımı dengeli.',
            takeawayEn:
              irregularities.minEtaC < 0.8
                ? 'Weak story triggered (ηc < 0.80); TBDY penalizes R by multiplying it by 1.25·ηc.'
                : 'No weak story; lateral strength is well-balanced between ground and upper stories.',
          },
          {
            id: 'op-7-4',
            tag: 'TBDY Tablo 3.6 (B2)',
            titleTr: 'B2 Yumuşak Kat Oranı (ηki)',
            titleEn: 'B2 Soft Story Ratio (ηki)',
            questionTr: 'Zemin kat üst kata göre 2 kattan fazla esnek (yumuşak) mi?',
            questionEn: 'Is the ground story more than twice as flexible as the story above?',
            exampleSetupTr: `1. katın ortalama göreli öteleme oranını 2. katınkine böldüğümüzde ηk1 = ${f3(etaK)} (bina maks: ${f3(irregularities.maxEtaK)}).`,
            exampleSetupEn: `Dividing story 1’s average drift ratio by story 2’s gives ηk1 = ${f3(etaK)} (building max: ${f3(irregularities.maxEtaK)}).`,
            latexFormula: '\\eta_{ki} = \\frac{(\\Delta_i / h_i)_{\\text{ort}}}{(\\Delta_{i+1} / h_{i+1})_{\\text{ort}}} \\le 2.00',
            latexSubstitution: `\\eta_{k,\\max} = ${f3(irregularities.maxEtaK)} ${irregularities.maxEtaK <= 2.0 ? '\\le' : '>'} 2.00`,
            resultLabel: `ηk,max = ${f3(irregularities.maxEtaK)}`,
            takeawayTr:
              irregularities.maxEtaK > 2.0
                ? 'Yüksek zemin kat veya boş dükkan cephesi yumuşak kat oluşturdu; kolon/perde rijitliğini artırın.'
                : 'Katlar arası rijitlik geçişi yumuşak; B2 düzensizliği oluşmuyor.',
            takeawayEn:
              irregularities.maxEtaK > 2.0
                ? 'Tall or open ground floor created a soft story; stiffen ground columns or shear walls.'
                : 'Stiffness transitions smoothly across stories with no B2 soft-story hazard.',
          },
        ],
      };
    }

    case 8: {
      const dRow0 = driftPDelta.rows[0];
      const saeDD3 =
        hazard.dd3.sds > 0 && seismicX.tpRayleigh <= hazard.dd3.tb
          ? hazard.dd3.sds
          : hazard.dd3.sd1 / Math.max(seismicX.tpRayleigh, 0.05);
      const saeDD2 =
        hazard.dd2.sds > 0 && seismicX.tpRayleigh <= hazard.dd2.tb
          ? hazard.dd2.sds
          : hazard.dd2.sd1 / Math.max(seismicX.tpRayleigh, 0.05);
      const effDrift0 = dRow0 ? dRow0.deltaEffX / dRow0.hi : 0;
      return {
        step: 8,
        hookTr: `Bina depremde ne kadar yana yatar? Öteleme çarpanı λ, göreli öteleme, P-Delta ve deprem derzini 4 adımda çözelim.`,
        hookEn: `How far does the building sway? Let’s verify the λ factor, interstory drift, P-Delta, and seismic joint in 4 steps.`,
        operations: [
          {
            id: 'op-8-1',
            tag: 'TBDY §4.9.1.1',
            titleTr: 'DD-3 / DD-2 Spektral İvme Oranı (λ)',
            titleEn: 'DD-3 / DD-2 Spectral Ratio (λ)',
            questionTr: 'Sık deprem (DD-3) ile tasarım depremi (DD-2) ivmelerinin oranı nedir?',
            questionEn: 'What is the ratio of frequent (DD-3) to design (DD-2) elastic acceleration?',
            exampleSetupTr: `Sınırsız Rayleigh periyodunda (Tp = ${f3(seismicX.tpRayleigh)} s) Sae,DD3 = ${f3(saeDD3)} g ve Sae,DD2 = ${f3(saeDD2)} g.`,
            exampleSetupEn: `At uncapped Rayleigh period Tp = ${f3(seismicX.tpRayleigh)} s, Sae,DD3 = ${f3(saeDD3)} g and Sae,DD2 = ${f3(saeDD2)} g.`,
            latexFormula: '\\lambda = \\frac{S_{ae,\\text{DD3}}(T_p)}{S_{ae,\\text{DD2}}(T_p)}',
            latexSubstitution: `\\frac{${f3(saeDD3)}}{${f3(saeDD2)}} = ${f3(driftPDelta.lambdaX)}`,
            resultLabel: `λX = ${f3(driftPDelta.lambdaX)}`,
            takeawayTr: 'TBDY 2018 dolgu duvar hasarını DD-3 düzeyinde kontrol etmek için ötelemeyi λ ile ölçekler.',
            takeawayEn: 'TBDY 2018 scales drift by λ to limit nonstructural infill damage under frequent DD-3 shaking.',
          },
          {
            id: 'op-8-2',
            tag: 'TBDY Denk. (4.34)',
            titleTr: 'Sınırlandırılmış Göreli Kat Ötelemesi',
            titleEn: 'Normalized Interstory Drift Check',
            questionTr: 'En kritik kattaki göreli öteleme izin verilen % sınırı içinde mi?',
            questionEn: 'Does the worst-story drift stay within the allowable percentage limit?',
            exampleSetupTr: `1. kat etkin öteleme oranı ${f4(effDrift0)}, bina maksimumu ${f4(driftPDelta.maxDriftX)}; limit κ·0.008 = ${f4(driftPDelta.driftLimit)} (κ = ${f1(driftPDelta.kappa)}).`,
            exampleSetupEn: `Story 1 effective drift is ${f4(effDrift0)}, peak normalized drift is ${f4(driftPDelta.maxDriftX)}, and the limit is ${f4(driftPDelta.driftLimit)}.`,
            latexFormula: '\\lambda \\frac{\\delta_{i,\\max}}{h_i} \\le \\kappa \\cdot 0.008',
            latexSubstitution: `${f3(driftPDelta.lambdaX)} \\times ${f4(effDrift0)} \\;(\\max = ${f4(driftPDelta.maxDriftX)}) ${driftPDelta.maxDriftX <= driftPDelta.driftLimit ? '\\le' : '>'} ${f4(driftPDelta.driftLimit)}`,
            resultLabel: `${f2(driftPDelta.maxDriftX * 100)}% ≤ ${f2(driftPDelta.driftLimit * 100)}%`,
            takeawayTr:
              driftPDelta.maxDriftX <= driftPDelta.driftLimit
                ? 'Göreli öteleme sınırın altında; bölme duvarlarda erken kırılma beklenmez.'
                : 'Öteleme sınırı aşıldı; kolon/perde rijitliğini artırın veya esnek derzli duvar seçin.',
            takeawayEn:
              driftPDelta.maxDriftX <= driftPDelta.driftLimit
                ? 'Drift is within the code limit, protecting infill walls from early cracking.'
                : 'Drift limit exceeded; stiffen the lateral system or decouple infill walls with flexible joints.',
          },
          {
            id: 'op-8-3',
            tag: 'TBDY §4.9.2',
            titleTr: 'İkinci Mertebe (P-Delta) Göstergesi (θII)',
            titleEn: 'Second-Order P-Delta Index (θII)',
            questionTr: 'Bina yana yattıkça kendi ağırlığı devrilmeyi tehlikeli biçimde büyütüyor mu?',
            questionEn: 'Does gravity acting on lateral sway dangerously amplify overturning?',
            exampleSetupTr: `X yönündeki en büyük ikinci mertebe göstergesi θII,max = ${f4(driftPDelta.maxThetaX)}, izin verilen sınır ${f3(driftPDelta.thetaLimit)}.`,
            exampleSetupEn: `Peak X-direction stability index is θII,max = ${f4(driftPDelta.maxThetaX)} against limit ${f3(driftPDelta.thetaLimit)}.`,
            latexFormula: '\\theta_{II,i} = \\frac{(\\Delta_i)_{\\text{ort}} \\sum_{k=i}^{N} w_k}{V_i \\cdot h_i} \\le \\theta_{\\max}',
            latexSubstitution: `\\theta_{II,\\max} = ${f4(driftPDelta.maxThetaX)} ${driftPDelta.maxThetaX <= driftPDelta.thetaLimit ? '\\le' : '>'} ${f3(driftPDelta.thetaLimit)}`,
            resultLabel: `θII = ${f4(driftPDelta.maxThetaX)}`,
            takeawayTr: 'θII küçük kaldıkça P-Delta ek momentleri ihmal edilebilir düzeyde kalır ve stabilite güvendedir.',
            takeawayEn: 'Keeping θII below the limit ensures gravity P-Delta effects do not destabilize the frame.',
          },
          {
            id: 'op-8-4',
            tag: 'TBDY §4.9.3.2',
            titleTr: 'Minimum Deprem Derzi Boşluğu',
            titleEn: 'Minimum Seismic Joint Gap',
            questionTr: 'Komşu binayla çarpışmayı önlemek için kaç mm boşluk bırakılmalıdır?',
            questionEn: 'How many millimeters of gap are required to prevent pounding with an adjacent building?',
            exampleSetupTr: `Toplam yükseklik HN = ${f2(classification.hn)} m için yönetmelik kuralı (30 mm + her 3 m’de +10 mm) ile deplasman kontrolünü karşılaştırıyoruz.`,
            exampleSetupEn: `For HN = ${f2(classification.hn)} m, we check both the code minimum rule (30 mm + 10 mm per 3 m) and actual displacement.`,
            latexFormula: 'd_{\\min} = \\max\\!\\left(30,\\; 30 + 10\\left(\\frac{H_N}{3} - 2\\right)\\right)\\text{ mm}',
            latexSubstitution: `\\max\\!\\left(30,\\; 30 + 10\\left(\\frac{${f2(classification.hn)}}{3} - 2\\right)\\right) \\Rightarrow d = ${f0(driftPDelta.seismicJointRequiredMm)}\\text{ mm}`,
            resultLabel: `d = ${f0(driftPDelta.seismicJointRequiredMm)} mm`,
            takeawayTr: 'Derz boşluğu asla harç veya sert straforla doldurulmamalı; depremde iki blok serbestçe salınabilmelidir.',
            takeawayEn: 'Never fill seismic joints with rigid mortar; adjacent blocks must sway freely without pounding.',
          },
        ],
      };
    }

    case 9: {
      const col = rcDetailing.column;
      const beam = rcDetailing.beam;
      const joint = rcDetailing.joint;
      const wall = rcDetailing.wall;
      const acMm2 = col.b * 1000 * col.h * 1000;
      return {
        step: 9,
        hookTr: `Bölüm 7’nin beş kritik süneklik kuralını (kolon, güçlü kolon, kiriş kesmesi, birleşim ve perde) tek tek sayısal olarak doğrulayalım.`,
        hookEn: `Let’s verify Chapter 7’s five core ductility checks—column, SCWB, beam shear, joint shear, and shear wall—one by one.`,
        operations: [
          {
            id: 'op-9-1',
            tag: 'TBDY §7.3.1.2',
            titleTr: 'Kolon Eksenel Basınç Oranı',
            titleEn: 'Column Axial Compression Ratio',
            questionTr: 'Kolon ezilmeden sünek eğilme yapabilecek kadar rahat çalışıyor mu?',
            questionEn: 'Is the column lightly enough loaded to yield ductilely without crushing?',
            exampleSetupTr: `${f0(col.b * 1000)}×${f0(col.h * 1000)} mm kolonda (Ac = ${f0(acMm2)} mm²) eksenel yük Ndm = ${f0(col.ndm)} kN ve fck = ${massStiffness.fck} MPa.`,
            exampleSetupEn: `A ${f0(col.b * 1000)}×${f0(col.h * 1000)} mm column (Ac = ${f0(acMm2)} mm²) carries Ndm = ${f0(col.ndm)} kN with fck = ${massStiffness.fck} MPa.`,
            latexFormula: '\\frac{N_{dm}}{A_c \\cdot f_{ck}} \\le 0.40',
            latexSubstitution: `\\frac{${f0(col.ndm)} \\times 10^3}{${f0(acMm2)} \\times ${massStiffness.fck}} = ${f3(col.axialRatio)}`,
            resultLabel: `nk = ${f3(col.axialRatio)} (≤ 0.40)`,
            takeawayTr: 'Oran 0.40’ı aşarsa beton ani ezilir; kolon kesitini büyütmek veya beton sınıfını yükseltmek gerekir.',
            takeawayEn: 'Above 0.40 concrete crushes brittlely; enlarge the column section or increase concrete strength.',
          },
          {
            id: 'op-9-2',
            tag: 'TBDY §7.3.5',
            titleTr: 'Güçlü Kolon / Zayıf Kiriş Kontrolü',
            titleEn: 'Strong-Column / Weak-Beam Ratio',
            questionTr: 'Depremde plastik mafsal kolondan önce kirişte mi oluşacak?',
            questionEn: 'Will plastic hinges form safely in the beams before the columns?',
            exampleSetupTr: `Alt ve üst kolon momentleri toplamı ${f0(col.mra + col.mrTop)} kNm, birleşen kirişlerin momentleri toplamı ${f0(col.mriBeam + col.mrjBeam)} kNm.`,
            exampleSetupEn: `Sum of column capacities is ${f0(col.mra + col.mrTop)} kNm versus beam capacities ${f0(col.mriBeam + col.mrjBeam)} kNm.`,
            latexFormula: '\\frac{M_{ra} + M_{r\\ddot{u}}}{M_{ri} + M_{rj}} \\ge 1.20',
            latexSubstitution: `\\frac{${f0(col.mra)} + ${f0(col.mrTop)}}{${f0(col.mriBeam)} + ${f0(col.mrjBeam)}} = ${f2(col.scwbRatio)}`,
            resultLabel: `SCWB = ${f2(col.scwbRatio)} (≥ 1.20)`,
            takeawayTr: '1.20 oranı kat mekanizması (toptan göçme) yerine kirişlerde kontrollü enerji sönümlemesi sağlar.',
            takeawayEn: 'A ratio ≥ 1.20 prevents story collapse by forcing ductile hinging into the beams first.',
          },
          {
            id: 'op-9-3',
            tag: 'TBDY Denk. (7.9)',
            titleTr: 'Kiriş Kapasite Kesme Kuvveti (Ve)',
            titleEn: 'Beam Capacity Shear Force (Ve)',
            questionTr: 'Kiriş iki ucunda akmaya ulaştığında etriyeler kaç kN kesme taşımalıdır?',
            questionEn: 'How much shear must stirrups resist when both beam ends yield?',
            exampleSetupTr: `Düşey yük kesmesi Vdy = ${f1(beam.vdy)} kN, uç pekleşmeli momentler Mpi = ${f1(beam.mpi)} ve Mpj = ${f1(beam.mpj)} kNm, net açıklık ln = ${f2(beam.ln)} m.`,
            exampleSetupEn: `Gravity shear is Vdy = ${f1(beam.vdy)} kN, end plastic moments are ${f1(beam.mpi)} and ${f1(beam.mpj)} kNm over clear span ln = ${f2(beam.ln)} m.`,
            latexFormula: 'V_e = V_{dy} + \\frac{M_{pi} + M_{pj}}{l_n}',
            latexSubstitution: `${f1(beam.vdy)} + \\frac{${f1(beam.mpi)} + ${f1(beam.mpj)}}{${f2(beam.ln)}} = ${f1(beam.ve)}\\text{ kN}`,
            resultLabel: `Ve = ${f1(beam.ve)} kN`,
            takeawayTr: 'Kapasite kesmesi analizin verdiği kesmeden büyük çıkar; böylece gevrek kesme kırılması önlenir.',
            takeawayEn: 'Designing stirrups for capacity shear prevents brittle diagonal shear failure before bending yield.',
          },
          {
            id: 'op-9-4',
            tag: 'TBDY Denk. (7.11)',
            titleTr: 'Kolon-Kiriş Birleşim Kesmesi (Ve)',
            titleEn: 'Beam-Column Joint Shear (Ve)',
            questionTr: 'Birleşim çekirdeğindeki kesme kuvveti betonun ezilme sınırını aşıyor mu?',
            questionEn: 'Does joint core shear stay below the concrete crushing limit?',
            exampleSetupTr: `Kiriş üst+alt donatıları As1+As2 = ${f0(joint.as1 + joint.as2)} mm², fyk = ${massStiffness.fyk} MPa, kolon kesmesi Vkol = ${f1(joint.vCol)} kN.`,
            exampleSetupEn: `Beam top+bottom steel is As1+As2 = ${f0(joint.as1 + joint.as2)} mm², fyk = ${massStiffness.fyk} MPa, and column shear is Vcol = ${f1(joint.vCol)} kN.`,
            latexFormula: 'V_e = 1.25\\,f_{yk}(A_{s1} + A_{s2}) - V_{\\text{kol}}',
            latexSubstitution: `1.25 \\times ${massStiffness.fyk} \\times ${f0(joint.as1 + joint.as2)}\\times 10^{-3} - ${f1(joint.vCol)} = ${f0(joint.ve)}\\text{ kN}`,
            resultLabel: `Ve = ${f0(joint.ve)} kN (≤ ${f0(joint.vLimit)} kN)`,
            takeawayTr: 'Birleşim kesmesi sınırı aşılırsa etriye eklemek yetmez; kolon boyutunu veya beton sınıfını büyütmek gerekir.',
            takeawayEn: 'If joint shear exceeds Vmax, stirrups alone cannot fix it—you must enlarge the column or raise fck.',
          },
          {
            id: 'op-9-5',
            tag: 'TBDY §7.6.2',
            titleTr: 'Perde Kritik Yüksekliği (Hcr)',
            titleEn: 'Shear Wall Critical Height (Hcr)',
            questionTr: 'Perde tabanından yukarı doğru kaç metre boyunca sık uç bölgesi donatısı gerekir?',
            questionEn: 'How high above the base must the shear wall have tightly confined boundary zones?',
            exampleSetupTr: `Perde uzunluğu lw = ${f2(wall.lw)} m ve toplam perde yüksekliği Hw = ${f2(wall.hw)} m için kritik bölge yüksekliği hesaplanır.`,
            exampleSetupEn: `For wall length lw = ${f2(wall.lw)} m and total height Hw = ${f2(wall.hw)} m, we compute Hcr.`,
            latexFormula: 'H_{cr} = \\min\\!\\left(2\\,l_w,\\; \\max\\!\\left(l_w,\\; \\frac{H_w}{6}\\right)\\right)',
            latexSubstitution: `\\min\\!\\left(${f2(2 * wall.lw)},\\; \\max(${f2(wall.lw)},\\; ${f2(wall.hw / 6)})\\right) = ${f2(wall.hcr)}\\text{ m}`,
            resultLabel: `Hcr = ${f2(wall.hcr)} m`,
            takeawayTr: `Tabandan itibaren ilk ${f2(wall.hcr)} m plastik mafsal bölgesidir; uç bölgelerinde minimum %0.2 boyuna donatı ve sık etriye şarttır.`,
            takeawayEn: `The bottom ${f2(wall.hcr)} m is the plastic hinge zone requiring ≥ 0.2% boundary steel and tight confinement.`,
          },
        ],
      };
    }

    case 10: {
      const wf = (foundation.bf * foundation.lf * foundation.lf) / 6;
      return {
        step: 10,
        hookTr: `Bölüm 16’da radye temelin zemine bastığı gerilmeyi, taşıma gücünü, kaymayı ve kolon zımbalamasını 4 net işlemle kontrol edelim.`,
        hookEn: `In Chapter 16, let’s check mat bearing pressure, design capacity, sliding resistance, and column punching in 4 focused steps.`,
        operations: [
          {
            id: 'op-10-1',
            tag: 'TBDY §16.8',
            titleTr: 'Maksimum Taban Gerilmesi (qmax)',
            titleEn: 'Peak Mat Bearing Pressure (qmax)',
            questionTr: 'Düşey yük + devrilme momenti altında temel kenarında zemin basıncı kaç kPa olur?',
            questionEn: 'What peak soil pressure occurs at the mat edge under gravity plus overturning?',
            exampleSetupTr: `${f1(foundation.bf)}×${f1(foundation.lf)} m radye (Af = ${f1(foundation.af)} m², Wf = ${f1(wf)} m³) üzerinde Nf = ${f0(foundation.nfTotal)} kN ve Mf = ${f0(foundation.mfTotal)} kNm.`,
            exampleSetupEn: `The ${f1(foundation.bf)}×${f1(foundation.lf)} m mat (Af = ${f1(foundation.af)} m², Wf = ${f1(wf)} m³) carries Nf = ${f0(foundation.nfTotal)} kN and Mf = ${f0(foundation.mfTotal)} kNm.`,
            latexFormula: 'q_{\\max} = \\frac{N_f}{A_f} + \\frac{M_f}{B_f L_f^2 / 6}',
            latexSubstitution: `\\frac{${f0(foundation.nfTotal)}}{${f1(foundation.af)}} + \\frac{${f0(foundation.mfTotal)}}{${f1(wf)}} = ${f1(foundation.qMax)}\\text{ kPa}`,
            resultLabel: `qmax = ${f1(foundation.qMax)} kPa`,
            takeawayTr: 'Devrilme momenti radyenin bir kenarında basıncı artırır; ampatmanı genişletmek qmax’ı hızla düşürür.',
            takeawayEn: 'Overturning raises pressure along one mat edge; widening the mat extension quickly lowers qmax.',
          },
          {
            id: 'op-10-2',
            tag: 'TBDY §16.8.2',
            titleTr: 'Tasarım Zemin Taşıma Gücü (qt)',
            titleEn: 'Design Soil Bearing Capacity (qt)',
            questionTr: 'Geoteknik rapordaki karakteristik qk değeri tasarımda hangi katsayıya bölünür?',
            questionEn: 'How is characteristic bearing capacity qk reduced for seismic design?',
            exampleSetupTr: `Zemin karakteristik taşıma gücü qk = ${f0(foundation.qkChar)} kPa. TBDY §16.8.2 gereği γRv = 1.40 dayanım katsayısına bölünür.`,
            exampleSetupEn: `Characteristic bearing is qk = ${f0(foundation.qkChar)} kPa. TBDY §16.8.2 divides by resistance factor γRv = 1.40.`,
            latexFormula: 'q_t = \\frac{q_k}{\\gamma_{Rv}} = \\frac{q_k}{1.40}',
            latexSubstitution: `\\frac{${f0(foundation.qkChar)}}{1.40} = ${f1(foundation.qtDesign)}\\text{ kPa}`,
            resultLabel: `qt = ${f1(foundation.qtDesign)} kPa`,
            takeawayTr:
              foundation.qMax <= foundation.qtDesign
                ? `qmax (${f1(foundation.qMax)}) ≤ qt (${f1(foundation.qtDesign)}) olduğu için zemin taşıma gücü yeterlidir.`
                : `qmax > qt! Radye ampatmanını büyütmek veya zemin iyileştirmesi yapmak gerekir.`,
            takeawayEn:
              foundation.qMax <= foundation.qtDesign
                ? `Since qmax (${f1(foundation.qMax)}) ≤ qt (${f1(foundation.qtDesign)}), soil bearing is adequate.`
                : `qmax exceeds qt; widen the mat footprint or improve the bearing soil.`,
          },
          {
            id: 'op-10-3',
            tag: 'TBDY §16.8.3',
            titleTr: 'Taban Sürtünme Kayma Direnci (Rth)',
            titleEn: 'Base Friction Sliding Resistance (Rth)',
            questionTr: 'Temel tabanındaki sürtünme tek başına taban kesme kuvvetini (VtE) tutabiliyor mu?',
            questionEn: 'Can base friction alone resist the horizontal seismic base shear?',
            exampleSetupTr: `Düşey yük 0.9·Nf = ${f0(0.9 * foundation.nfTotal)} kN, sürtünme tanδ = 0.60, katsayı γRh = 1.10; taban kesme VtE = ${f0(foundation.vteBase)} kN.`,
            exampleSetupEn: `With 0.9·Nf = ${f0(0.9 * foundation.nfTotal)} kN, tanδ = 0.60, and γRh = 1.10, we compare against VtE = ${f0(foundation.vteBase)} kN.`,
            latexFormula: 'R_{th} = \\frac{0.9 \\cdot N_f \\cdot \\tan\\delta}{1.10}',
            latexSubstitution: `\\frac{0.9 \\times ${f0(foundation.nfTotal)} \\times 0.60}{1.10} = ${f0(foundation.rthFriction)}\\text{ kN}`,
            resultLabel: `Rth = ${f0(foundation.rthFriction)} kN`,
            takeawayTr: 'Kayma güvenliğinde düşey yükün 0.9 katı alınır ki yukarı yönlü deprem etkisi güvenli tarafta kalsın.',
            takeawayEn: 'Using 0.9·Nf keeps the sliding check conservative against vertical seismic uplift.',
          },
          {
            id: 'op-10-4',
            tag: 'TS 500 · §8.3',
            titleTr: 'Kolon Zımbalama Kontrolü (Vpd ≤ Vpr)',
            titleEn: 'Column Punching Shear Check (Vpd ≤ Vpr)',
            questionTr: 'İç kolon radye plağını delip geçme (zımbalama) riski taşıyor mu?',
            questionEn: 'Could an interior column punch through the mat slab?',
            exampleSetupTr: `Kritik kolon zımbalama kuvveti Vpd = ${f0(foundation.vpdPunch)} kN, radye kalınlığıyla sağlanan dayanım Vpr = ${f0(foundation.vprPunch)} kN.`,
            exampleSetupEn: `Critical column punching demand is Vpd = ${f0(foundation.vpdPunch)} kN vs. mat capacity Vpr = ${f0(foundation.vprPunch)} kN.`,
            latexFormula: 'V_{pd} \\le V_{pr}',
            latexSubstitution: `${f0(foundation.vpdPunch)}\\text{ kN} ${foundation.vpdPunch <= foundation.vprPunch ? '\\le' : '>'} ${f0(foundation.vprPunch)}\\text{ kN}`,
            resultLabel: `${f0(foundation.vpdPunch)} / ${f0(foundation.vprPunch)} kN`,
            takeawayTr:
              foundation.vpdPunch <= foundation.vprPunch
                ? 'Radye kalınlığı zımbalamaya karşı güvenli.'
                : 'Zımbalama riski var; radye kalınlığını artırın veya zımbalama donatısı yerleştirin.',
            takeawayEn:
              foundation.vpdPunch <= foundation.vprPunch
                ? 'Mat thickness safely resists column punching shear.'
                : 'Punching capacity is exceeded; thicken the mat slab or add punching shear reinforcement.',
          },
        ],
      };
    }

    case 11: {
      const col = rcDetailing.column;
      const hookTail = Math.max(6 * input.colStirrupDia, 80);
      const mandrilDia = 5 * input.colStirrupDia;
      const lapLenMm = 50 * input.colLongBarDia;
      const clearH = (input.h1 - input.beamDepth) * 1000;
      const lcMm = Math.max(col.h * 1000, clearH / 6, 500);
      return {
        step: 11,
        hookTr: `Beton dökülmeden önce şantiyede şerit metreyle ölçeceğimiz 4 hayati donatı boyunu binamızın çaplarıyla hesaplayalım.`,
        hookEn: `Before pouring concrete, let’s calculate the 4 critical rebar lengths a site engineer checks with a tape measure.`,
        operations: [
          {
            id: 'op-11-1',
            tag: 'TBDY §7.2.8',
            titleTr: '135° Deprem Kancası Düz Ucu (Lkanca)',
            titleEn: '135° Seismic Hook Extension',
            questionTr: 'Etriye 135° büküldükten sonra içeriye kaç mm düz uzamalıdır?',
            questionEn: 'How long must the straight tail be after the 135° stirrup bend?',
            exampleSetupTr: `Projede seçilen kolon etriye çapı φet = ${input.colStirrupDia} mm. Kural: 6φ ile 80 mm’nin büyüğü.`,
            exampleSetupEn: `Selected column stirrup diameter is φ = ${input.colStirrupDia} mm. Rule: max of 6φ and 80 mm.`,
            latexFormula: 'L_{\\text{kanca}} = \\max(6\\phi_{\\text{et}},\\; 80\\text{ mm})',
            latexSubstitution: `\\max(6 \\times ${input.colStirrupDia},\\; 80) = ${hookTail}\\text{ mm}`,
            resultLabel: `Lkanca = ${hookTail} mm`,
            takeawayTr: '90° açık kancalar depremde kabuk betonu dökülünce açılır; 135° kanca çekirdeğe kenetlenir.',
            takeawayEn: '90° hooks open once cover spalls; 135° hooks stay anchored inside the confined concrete core.',
          },
          {
            id: 'op-11-2',
            tag: 'TBDY §7.2.8',
            titleTr: 'Etriye Büküm Mandrel Çapı (Dm)',
            titleEn: 'Stirrup Bend Mandrel Diameter (Dm)',
            questionTr: 'Etriye bükülürken çeliği çatlatmamak için minimum pim çapı ne olmalıdır?',
            questionEn: 'What minimum pin diameter avoids cracking the rebar during bending?',
            exampleSetupTr: `φet = ${input.colStirrupDia} mm etriye için büküm silindiri çapı en az 5φ olmalıdır.`,
            exampleSetupEn: `For a φ = ${input.colStirrupDia} mm stirrup, the bending mandrel must be at least 5φ.`,
            latexFormula: 'D_m \\ge 5\\,\\phi_{\\text{et}}',
            latexSubstitution: `5 \\times ${input.colStirrupDia} = ${mandrilDia}\\text{ mm}`,
            resultLabel: `Dm ≥ ${mandrilDia} mm`,
            takeawayTr: 'Keskin köşeli büküm çelikte mikro çatlak oluşturur ve deprem çevrimlerinde etriyeyi koparır.',
            takeawayEn: 'Overly tight bends micro-crack the steel and cause premature stirrup fracture in earthquakes.',
          },
          {
            id: 'op-11-3',
            tag: 'TS 500 · §7.3.6',
            titleTr: 'Kolon Orta 1/3 Bindirme Boyu (lb)',
            titleEn: 'Column Middle-Third Lap Splice (lb)',
            questionTr: 'Kolon filiz ekleri orta bölgede üst üste kaç cm bindirilmelidir?',
            questionEn: 'How long must column longitudinal bars overlap in the middle third?',
            exampleSetupTr: `Kolon boyuna donatı çapı φboy = ${input.colLongBarDia} mm. Pratik şantiye kontrolü için 50φ kuralını uyguluyoruz.`,
            exampleSetupEn: `Column main bar diameter is φ = ${input.colLongBarDia} mm. We apply the standard 50φ lap check.`,
            latexFormula: 'l_b \\approx 50\\,\\phi_{\\text{boy}}',
            latexSubstitution: `50 \\times ${input.colLongBarDia} = ${lapLenMm}\\text{ mm} = ${f2(lapLenMm / 1000)}\\text{ m}`,
            resultLabel: `lb = ${lapLenMm} mm`,
            takeawayTr: 'Bindirmeyi kolon dibinde (plastik mafsalda) yapmak yerine orta 1/3 bölgede yapmak sünekliği korur.',
            takeawayEn: 'Placing lap splices in the column middle third keeps splices out of the high-moment end hinge zones.',
          },
          {
            id: 'op-11-4',
            tag: 'TBDY §7.3.4',
            titleTr: 'Kolon Sarılma Bölgesi Boyu (lc)',
            titleEn: 'Column Confinement Zone Length (lc)',
            questionTr: 'Kolon alt ve üst uçlarında etriye sıklaştırması kaç mm boyunca sürmelidir?',
            questionEn: 'Over what length at top and bottom of the column must stirrups be tightly spaced?',
            exampleSetupTr: `Kolon boyutu h = ${f0(col.h * 1000)} mm ve zemin kat net yüksekliği ln = ${f0(clearH)} mm için üç değerin büyüğünü alıyoruz.`,
            exampleSetupEn: `With column depth h = ${f0(col.h * 1000)} mm and clear height ln = ${f0(clearH)} mm, we take the largest of three limits.`,
            latexFormula: 'l_c = \\max\\!\\left(h_{\\text{kol}},\\; \\frac{l_n}{6},\\; 500\\text{ mm}\\right)',
            latexSubstitution: `\\max(${f0(col.h * 1000)},\\; ${f0(clearH / 6)},\\; 500) = ${f0(lcMm)}\\text{ mm}`,
            resultLabel: `lc = ${f0(lcMm)} mm`,
            takeawayTr: `Hem kolon dibinde hem kiriş altında ${f0(lcMm)} mm boyunca sık etriye atılmalıdır.`,
            takeawayEn: `Tightly spaced hoops must extend ${f0(lcMm)} mm from both the floor slab and the beam soffit.`,
          },
        ],
      };
    }

    case 12: {
      const floorVolM3 = massStiffness.floorArea * (input.slabThickness + 0.08);
      const reqSets = Math.max(1, Math.ceil(floorVolM3 / 50));
      const crit1 = massStiffness.fck + 4;
      const crit2 = massStiffness.fck - 4;
      const evapSample = 5 * (Math.pow(30 + 18, 2.5) - 0.4 * Math.pow(30 + 18, 2.5)) * (18 + 4) * 1e-6;
      return {
        step: 12,
        hookTr: `1 katın beton dökümünde kaç m³ beton sipariş edeceğimizi, kaç EBİS numunesi alacağımızı ve 28 günlük kabul sınırlarını 4 adımda çözelim.`,
        hookEn: `Let’s calculate 1-story concrete volume, mandatory EBİS sample sets, 28-day conformity, and evaporation risk in 4 steps.`,
        operations: [
          {
            id: 'op-12-1',
            tag: 'Şantiye Metrajı',
            titleTr: '1 Kat Beton Hacmi (Vkat)',
            titleEn: '1-Story Concrete Pour Volume',
            questionTr: 'Tek bir katın döşeme + kiriş dökümü için yaklaşık kaç m³ beton gerekir?',
            questionEn: 'Approximately how many m³ of concrete are needed for one floor pour?',
            exampleSetupTr: `Kat alanı ${f1(massStiffness.floorArea)} m², döşeme kalınlığı ${f2(input.slabThickness)} m (+0.08 m eşdeğer kiriş payı).`,
            exampleSetupEn: `Floor area is ${f1(massStiffness.floorArea)} m² with ${f2(input.slabThickness)} m slab (+0.08 m equivalent beam volume).`,
            latexFormula: 'V_{\\text{kat}} = A_{\\text{kat}} \\cdot (h_f + 0.08)',
            latexSubstitution: `${f1(massStiffness.floorArea)} \\times ${f2(input.slabThickness + 0.08)} = ${f1(floorVolM3)}\\text{ m}^3`,
            resultLabel: `Vkat = ${f1(floorVolM3)} m³`,
            takeawayTr: 'Doğru metraj soğuk derz oluşmadan kesintisiz beton pompalamak için şarttır.',
            takeawayEn: 'Accurate volume ordering prevents cold joints caused by mid-pour truck delays.',
          },
          {
            id: 'op-12-2',
            tag: 'EBİS · TS EN 206',
            titleTr: 'Zorunlu EBİS Numune Seti Sayısı',
            titleEn: 'Mandatory EBİS Sample Sets',
            questionTr: 'Bu kat dökümünde şantiyeden en az kaç set çipli küp numunesi alınmalıdır?',
            questionEn: 'How many RFID-tagged concrete sample sets are mandatory for this pour?',
            exampleSetupTr: `Yönetmelik her 50 m³ (veya kısmi) döküm için en az 1 numune seti ister; Vkat = ${f1(floorVolM3)} m³.`,
            exampleSetupEn: `Regulations require at least 1 sample set per 50 m³ (rounded up) for Vkat = ${f1(floorVolM3)} m³.`,
            latexFormula: 'n_{\\text{set}} = \\left\\lceil \\frac{V_{\\text{kat}}}{50} \\right\\rceil',
            latexSubstitution: `\\left\\lceil \\frac{${f1(floorVolM3)}}{50} \\right\\rceil = ${reqSets}`,
            resultLabel: isTr ? `${reqSets} set` : `${reqSets} sets`,
            takeawayTr: 'Numuneler 24 saat şantiyede korunup EBİS kayıtlı laboratuvarda 7 ve 28 günde kırılır.',
            takeawayEn: 'Cubes cure on site for 24 hours before 7- and 28-day testing at an EBİS-tracked lab.',
          },
          {
            id: 'op-12-3',
            tag: 'TS EN 206',
            titleTr: '28 Günlük Beton Kabul Kriterleri',
            titleEn: '28-Day Conformity Thresholds',
            questionTr: `${input.concreteGrade} betonunun kabul edilmesi için ortalama ve en küçük deney sonucu kaç MPa olmalıdır?`,
            questionEn: `What mean and minimum 28-day test strengths must ${input.concreteGrade} achieve?`,
            exampleSetupTr: `Seçili beton ${input.concreteGrade} için karakteristik dayanım fck = ${massStiffness.fck} MPa.`,
            exampleSetupEn: `Selected grade ${input.concreteGrade} has characteristic cylinder strength fck = ${massStiffness.fck} MPa.`,
            latexFormula: 'f_{cm} \\ge f_{ck} + 4, \\quad f_{ci,\\min} \\ge f_{ck} - 4',
            latexSubstitution: `f_{cm} \\ge ${massStiffness.fck} + 4 = ${crit1}\\text{ MPa}, \\quad f_{ci,\\min} \\ge ${massStiffness.fck} - 4 = ${crit2}\\text{ MPa}`,
            resultLabel: `≥ ${crit1} / ≥ ${crit2} MPa`,
            takeawayTr: 'Hem grup ortalaması hem de tekil en düşük numune kriteri aynı anda sağlanmalıdır.',
            takeawayEn: 'Both the group mean and every individual specimen must pass simultaneously.',
          },
          {
            id: 'op-12-4',
            tag: 'ACI 305 · Menzel',
            titleTr: 'Plastik Büzülme Buharlaşma Hızı (E)',
            titleEn: 'Plastic Shrinkage Evaporation Rate (E)',
            questionTr: 'Sıcak ve rüzgarlı bir günde beton yüzeyi ne kadar hızlı su kaybeder?',
            questionEn: 'How fast does fresh concrete lose surface moisture on a hot, windy day?',
            exampleSetupTr: 'Örnek sıcak döküm: Hava/beton 30 °C, bağıl nem %40 (r = 0.40), rüzgar V = 18 km/h.',
            exampleSetupEn: 'Hot-weather example: air/concrete 30 °C, RH 40% (r = 0.40), wind V = 18 km/h.',
            latexFormula: 'E = 5\\left[(T_c+18)^{2.5} - r(T_a+18)^{2.5}\\right](V+4)\\cdot 10^{-6}',
            latexSubstitution: `5\\left[48^{2.5} - 0.40\\cdot 48^{2.5}\\right](18+4)\\cdot 10^{-6} = ${f2(evapSample)}\\text{ kg/m}^2\\text{/h}`,
            resultLabel: `E = ${f2(evapSample)} kg/m²/h`,
            takeawayTr: 'E > 1.0 kg/m²/h plastik büzülme çatlağı alarmıdır; hemen rüzgar perdesi, sisleme veya kür malzemesi uygulanmalıdır.',
            takeawayEn: 'E > 1.0 kg/m²/h signals high plastic shrinkage cracking risk; apply fogging, windbreaks, or curing compound.',
          },
        ],
      };
    }

    case 13: {
      const fckEff = Math.max(massStiffness.fck, 20);
      const gradeMod = Math.pow(30 / fckEff, 0.75);
      const kEffXS1 = 6.0 * gradeMod;
      const xc50 = kEffXS1 * Math.sqrt(50);
      const tInit = Math.pow(40 / kEffXS1, 2);
      return {
        step: 13,
        hookTr: `Kıyı ortamında (XS1, 40 mm paspayı) ${input.concreteGrade} betonunun donatıyı kaç yıl korozyondan koruyacağını 3 işlemde hesaplayalım.`,
        hookEn: `Let’s estimate how many years ${input.concreteGrade} concrete with 40 mm cover protects rebar in coastal XS1 exposure in 3 steps.`,
        operations: [
          {
            id: 'op-13-1',
            tag: 'TS EN 206 · Durabilite',
            titleTr: 'Etkin Karbonatlaşma Katsayısı (keff)',
            titleEn: 'Effective Carbonation Coefficient (keff)',
            questionTr: `${input.concreteGrade} beton sınıfı karbondioksit geçiş hızını nasıl etkiler?`,
            questionEn: `How does ${input.concreteGrade} concrete grade affect carbonation speed?`,
            exampleSetupTr: `Kıyı sınıfı XS1 için referans katsayı kc = 6.0 mm/√yıl; seçili beton fck = ${fckEff} MPa.`,
            exampleSetupEn: `Baseline coastal XS1 rate is kc = 6.0 mm/√yr, adjusted for selected grade fck = ${fckEff} MPa.`,
            latexFormula: 'k_{\\text{eff}} = k_c \\cdot \\left(\\frac{30}{f_{ck}}\\right)^{0.75}',
            latexSubstitution: `6.0 \\times \\left(\\frac{30}{${fckEff}}\\right)^{0.75} = ${f2(kEffXS1)}`,
            resultLabel: isTr ? `keff = ${f2(kEffXS1)} mm/√yıl` : `keff = ${f2(kEffXS1)} mm/√yr`,
            takeawayTr: 'Beton sınıfı yükseldikçe gözeneklilik azalır ve karbonatlaşma cephesi belirgin biçimde yavaşlar.',
            takeawayEn: 'Higher concrete strength reduces porosity and significantly slows carbonation ingress.',
          },
          {
            id: 'op-13-2',
            tag: 'Fick Difüzyon Yasası',
            titleTr: '50 Yıllık Karbonatlaşma Derinliği xc(50)',
            titleEn: '50-Year Carbonation Depth xc(50)',
            questionTr: '50 yılın sonunda karbonatlaşma cephesi betonun kaç mm içine ilerler?',
            questionEn: 'How many millimeters deep does carbonation penetrate after 50 years?',
            exampleSetupTr: `Az önce bulduğumuz keff = ${f2(kEffXS1)} değerini √50 ≈ 7.071 ile çarpıyoruz.`,
            exampleSetupEn: `We multiply keff = ${f2(kEffXS1)} by √50 ≈ 7.071.`,
            latexFormula: 'x_c(t) = k_{\\text{eff}} \\sqrt{t}',
            latexSubstitution: `${f2(kEffXS1)} \\times \\sqrt{50} = ${f1(xc50)}\\text{ mm}`,
            resultLabel: `xc(50) = ${f1(xc50)} mm`,
            takeawayTr:
              xc50 <= 40
                ? '50 yıl sonunda cephe 40 mm paspayını aşmıyor; donatı pasif koruma altında kalır.'
                : '50 yıl dolmadan cephe 40 mm paspayını aşıyor; beton sınıfını veya paspayını artırmak gerekir.',
            takeawayEn:
              xc50 <= 40
                ? 'After 50 years the front stays within the 40 mm cover, keeping steel passivated.'
                : 'The front breaches 40 mm cover before year 50; raise concrete grade or cover thickness.',
          },
          {
            id: 'op-13-3',
            tag: 'Servis Ömrü',
            titleTr: 'Korozyon Başlangıç Süresi (tinit)',
            titleEn: 'Corrosion Initiation Time (tinit)',
            questionTr: '40 mm paspayı aşılarak donatıda paslanma kaçıncı yılda başlar?',
            questionEn: 'At which year does carbonation reach the rebar at 40 mm depth?',
            exampleSetupTr: `Net paspayı c = 40 mm ve hız keff = ${f2(kEffXS1)} değerini t = (c / keff)² formülüne yerleştiriyoruz.`,
            exampleSetupEn: `We solve t = (c / keff)² for cover c = 40 mm and keff = ${f2(kEffXS1)}.`,
            latexFormula: 't_{\\text{init}} = \\left(\\frac{c}{k_{\\text{eff}}}\\right)^2',
            latexSubstitution: `\\left(\\frac{40}{${f2(kEffXS1)}}\\right)^2 = ${f1(Math.min(120, tInit))}`,
            resultLabel: isTr
              ? `tinit = ${f1(Math.min(120, tInit))} yıl`
              : `tinit = ${f1(Math.min(120, tInit))} yr`,
            takeawayTr: 'Paspayı kareli etki yapar: paspayını 30 mm’den 40 mm’ye çıkarmak korozyon ömrünü %78 uzatır.',
            takeawayEn: 'Cover acts quadratically: increasing cover from 30 mm to 40 mm extends initiation life by 78%.',
          },
        ],
      };
    }

    case 14: {
      const totalArea = massStiffness.floorArea * input.stories;
      const ch15Plan = computeChapter15Sampling(totalArea, input.stories, input.bks, 'comprehensive', true);
      const sampleCores = [18.5, 21.0, 22.4, 20.1, 11.8, 21.5];
      const coreStats = evaluateCoreSamples(sampleCores);
      const othersMean = (18.5 + 21.0 + 22.4 + 20.1 + 21.5) / 5;
      const outlierThresh = 0.75 * othersMean;
      return {
        step: 14,
        hookTr: `Mevcut bir binada Bölüm 15’e göre kaç karot alınacağını ve sapan numune elendikten sonra beton dayanımının nasıl bulunacağını 4 adımda çözelim.`,
        hookEn: `Let’s walk through Chapter 15 existing-building core count, the 75% outlier rule, and existing concrete strength in 4 steps.`,
        operations: [
          {
            id: 'op-14-1',
            tag: 'TBDY §15.2.5.3',
            titleTr: 'Minimum Karot Adedi (nmin)',
            titleEn: 'Minimum Core Sample Count (nmin)',
            questionTr: 'Kapsamlı bilgi düzeyi için bu binadan en az kaç karot alınmalıdır?',
            questionEn: 'How many concrete cores are required for Comprehensive Knowledge Level?',
            exampleSetupTr: `Toplam inşaat alanı Atop = ${f0(totalArea)} m² ve kat sayısı N = ${input.stories}. Üç yönetmelik sınırının büyüğü alınır.`,
            exampleSetupEn: `Total floor area is Atop = ${f0(totalArea)} m² across N = ${input.stories} stories. We take the maximum of three code floors.`,
            latexFormula: 'n_{\\min} = \\max\\!\\left(9,\\; 3 + 2(N - 1),\\; \\lceil A_{\\text{top}}/400 \\rceil\\right)',
            latexSubstitution: `\\max\\!\\left(9,\\; ${3 + 2 * (input.stories - 1)},\\; ${Math.ceil(totalArea / 400)}\\right) = ${ch15Plan.minCoresTotal}`,
            resultLabel: isTr ? `${ch15Plan.minCoresTotal} adet karot` : `${ch15Plan.minCoresTotal} cores`,
            takeawayTr: 'Yetersiz sayıda karot almak Bilgi Düzeyi Katsayısını düşürerek mevcut binayı gereksiz yere cezalandırır.',
            takeawayEn: 'Taking fewer cores lowers the Knowledge Level Factor and penalizes calculated member capacities.',
          },
          {
            id: 'op-14-2',
            tag: 'TBDY §15.2.5.3',
            titleTr: '%75 Sapan Numune Eleme Testi',
            titleEn: '75% Outlier Screening Rule',
            questionTr: 'Örnek 6 karot içindeki 11.8 MPa’lık çok düşük sonuç istatistikten atılır mı?',
            questionEn: 'Should the unusually low 11.8 MPa core be discarded as an outlier?',
            exampleSetupTr: `Kalan 5 karotun (18.5, 21.0, 22.4, 20.1, 21.5 MPa) ortalaması ${f2(othersMean)} MPa. Bunun %75’ini hesaplıyoruz.`,
            exampleSetupEn: `The other 5 cores average ${f2(othersMean)} MPa. We compute 75% of that mean as the cutoff.`,
            latexFormula: 'f_{\\min} < 0.75 \\cdot \\bar{f}_{\\text{diğer}}',
            latexSubstitution: `0.75 \\times ${f2(othersMean)} = ${f2(outlierThresh)}\\text{ MPa} > 11.8\\text{ MPa}`,
            resultLabel: `${f2(outlierThresh)} MPa (> 11.8)`,
            takeawayTr: 'En fazla 1 adet sapan karot, diğerlerinin ortalamasının %75’inden küçükse hesaptan çıkarılabilir.',
            takeawayEn: 'At most one outlier core below 75% of the remaining cores’ mean may be excluded.',
          },
          {
            id: 'op-14-3',
            tag: 'TBDY §15.2.5.3',
            titleTr: 'Mevcut Beton Dayanımı (fcm)',
            titleEn: 'Existing Concrete Strength (fcm)',
            questionTr: 'Kalan karotların ortalama ve standart sapmasından tasarım dayanımı nasıl bulunur?',
            questionEn: 'How do mean and standard deviation combine into existing concrete strength fcm?',
            exampleSetupTr: `Kalan 5 karotun ortalaması ${f2(coreStats.mean)} MPa, standart sapması σ = ${f2(coreStats.stdDev)} MPa.`,
            exampleSetupEn: `The remaining 5 cores have mean ${f2(coreStats.mean)} MPa and standard deviation σ = ${f2(coreStats.stdDev)} MPa.`,
            latexFormula: 'f_{cm} = \\max(\\bar{f} - \\sigma,\\; 0.85\\,\\bar{f})',
            latexSubstitution: `\\max(${f2(coreStats.meanMinusStd)},\\; ${f2(coreStats.eightyFivePctMean)}) = ${f2(coreStats.fcmExisting)}\\text{ MPa}`,
            resultLabel: `fcm = ${f2(coreStats.fcmExisting)} MPa`,
            takeawayTr: 'TBDY yeni binalardaki fcd yerine mevcut binalarda istatistiksel fcm değerini kullanır.',
            takeawayEn: 'For existing buildings, TBDY uses statistical fcm instead of new-construction fcd.',
          },
          {
            id: 'op-14-4',
            tag: 'TBDY Tablo 15.1',
            titleTr: 'Bilgi Düzeyi Katsayısı (BDK)',
            titleEn: 'Knowledge Level Factor (KLF)',
            questionTr: 'Kapsamlı inceleme ile sınırlı inceleme arasındaki kapasite farkı nedir?',
            questionEn: 'How does Comprehensive vs. Limited knowledge affect member capacity?',
            exampleSetupTr: `Kapsamlı bilgi düzeyinde BDK = 1.00 (sınırlıda 0.75). Dayanım fcm = ${f2(coreStats.fcmExisting)} MPa ile çarpılır.`,
            exampleSetupEn: `Comprehensive knowledge earns factor 1.00 (vs. 0.75 for Limited), applied directly to fcm = ${f2(coreStats.fcmExisting)} MPa.`,
            latexFormula: 'f_{\\text{etkin}} = \\text{BDK} \\cdot f_{cm}',
            latexSubstitution: `1.00 \\times ${f2(coreStats.fcmExisting)} = ${f2(coreStats.fcmExisting)}\\text{ MPa}`,
            resultLabel: `BDK = 1.00 (${f2(coreStats.fcmExisting)} MPa)`,
            takeawayTr: 'Kapsamlı bilgi düzeyine çıkmak eleman kapasitelerinde %33’e varan gereksiz kaybı önler.',
            takeawayEn: 'Achieving Comprehensive knowledge avoids the 25% capacity penalty of Limited knowledge.',
          },
        ],
      };
    }

    case 15: {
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
      return {
        step: 15,
        hookTr: `Bölüm 9’da örnek bir C11 çelik çerçeve (HE340B / IPE360, S355) için olası akma, narinlik, yanal destek ve güçlü kolon kontrollerini tek tek yapalım.`,
        hookEn: `In Chapter 9, let’s check expected yield, flange compactness, lateral bracing, and SCWB for a C11 steel frame (HE340B / IPE360, S355).`,
        operations: [
          {
            id: 'op-15-1',
            tag: 'TBDY Tablo 9.2',
            titleTr: 'Olası Akma Dayanımı (Ry·Fy)',
            titleEn: 'Expected Yield Strength (Ry·Fy)',
            questionTr: 'Kapasite tasarımında S355 çeliğinin gerçekçi üst akma dayanımı kaç MPa alınır?',
            questionEn: 'What expected yield strength is used for S355 steel in capacity design?',
            exampleSetupTr: `S355 çeliğinin karakteristik akması Fy = 355 MPa, Tablo 9.2 olası dayanım katsayısı Ry = 1.25.`,
            exampleSetupEn: `S355 has nominal yield Fy = 355 MPa and Table 9.2 expected-yield factor Ry = 1.25.`,
            latexFormula: 'F_{ye} = R_y \\cdot F_y',
            latexSubstitution: `1.25 \\times 355 = ${f0(1.25 * 355)}\\text{ MPa}`,
            resultLabel: `Fye = ${f0(1.25 * 355)} MPa`,
            takeawayTr: 'Gerçek çelik genellikle katalog değerinden daha güçlüdür; birleşim ve kolonlar bu yüksek kuvvete göre tasarlanır.',
            takeawayEn: 'Actual steel is stronger than nominal Fy; columns and connections must resist this expected yield.',
          },
          {
            id: 'op-15-2',
            tag: 'TBDY Tablo 9.3',
            titleTr: 'Kiriş Başlık Yerel Burkulma Narinliği',
            titleEn: 'Beam Flange Compactness Check',
            questionTr: 'IPE360 kiriş başlığı plastik dönme sırasında yerel olarak burkulmadan dayanır mı?',
            questionEn: 'Will the IPE360 beam flange resist local buckling during plastic rotation?',
            exampleSetupTr: `IPE360 için bf = ${steelRes.beam.bf} mm, tf = ${steelRes.beam.tf} mm, E = 200000 MPa ve Fy = 355 MPa.`,
            exampleSetupEn: `For IPE360, bf = ${steelRes.beam.bf} mm, tf = ${steelRes.beam.tf} mm, E = 200000 MPa, and Fy = 355 MPa.`,
            latexFormula: '\\frac{b_f}{2 t_f} \\le 0.30 \\sqrt{\\frac{E}{F_y}}',
            latexSubstitution: `\\frac{${steelRes.beam.bf}}{2 \\times ${steelRes.beam.tf}} = ${f2(steelRes.flangeSlendernessBeam)} \\le ${f2(steelRes.flangeLimit)}`,
            resultLabel: `${f2(steelRes.flangeSlendernessBeam)} ≤ ${f2(steelRes.flangeLimit)}`,
            takeawayTr: 'Sınırın altında kalmak, kirişin yüksek süneklikte burkulmadan büyük plastik dönme yapmasını güvence altına alır.',
            takeawayEn: 'Staying compact ensures the beam can undergo large plastic rotations without local flange buckling.',
          },
          {
            id: 'op-15-3',
            tag: 'TBDY Denk. (9.2)',
            titleTr: 'Maksimum Yanal Destek Aralığı (Lb,max)',
            titleEn: 'Max Lateral Bracing Spacing (Lb,max)',
            questionTr: 'IPE360 kirişin yanal burkulmasını önlemek için en fazla kaç metrede bir tutulmalıdır?',
            questionEn: 'What is the maximum spacing between lateral braces on the IPE360 beam?',
            exampleSetupTr: `IPE360 zayıf eksen atalet yarıçapı iy = ${steelRes.beam.iyMm} mm, E = 200000 MPa, Fy = 355 MPa.`,
            exampleSetupEn: `IPE360 weak-axis radius of gyration is iy = ${steelRes.beam.iyMm} mm with E/Fy = 200000/355.`,
            latexFormula: 'L_{b,\\max} = 0.086 \\cdot i_y \\cdot \\frac{E}{F_y}',
            latexSubstitution: `0.086 \\times ${steelRes.beam.iyMm} \\times \\frac{200000}{355} / 1000 = ${f2(steelRes.lbMaxM)}\\text{ m}`,
            resultLabel: `Lb,max = ${f2(steelRes.lbMaxM)} m`,
            takeawayTr: 'Plastik mafsal bölgelerinde hem üst hem alt başlık bu aralıktan daha sık yanal desteklenmelidir.',
            takeawayEn: 'Brace both top and bottom flanges within Lb,max near plastic hinges to stop lateral-torsional buckling.',
          },
          {
            id: 'op-15-4',
            tag: 'TBDY Denk. (9.7–9.8b)',
            titleTr: 'Çelik Güçlü Kolon / Zayıf Kiriş Oranı',
            titleEn: 'Steel Strong-Column / Weak-Beam Ratio',
            questionTr: 'HE340B kolonun azaltılmış plastik momenti, IPE360 kirişlerin pekleşmeli momentini geçiyor mu?',
            questionEn: 'Does the HE340B column exceed the strain-hardened moment of the IPE360 beams?',
            exampleSetupTr: `Kolon Mpc* = ${f0(steelRes.mpcStarKNm)} kNm (Puc = 1200 kN altında), kiriş Mpb* = ${f0(steelRes.mpbStarKNm)} kNm.`,
            exampleSetupEn: `Column Mpc* = ${f0(steelRes.mpcStarKNm)} kNm (under Puc = 1200 kN) vs. beam Mpb* = ${f0(steelRes.mpbStarKNm)} kNm.`,
            latexFormula: '\\frac{\\sum M_{pc}^*}{\\sum M_{pb}^*} > 1.00',
            latexSubstitution: `\\text{Oran} = ${f2(steelRes.scwbRatio)} > 1.00`,
            resultLabel: `SCWB = ${f2(steelRes.scwbRatio)} (> 1.00)`,
            takeawayTr: 'Oran 1.0’dan büyük olduğu için deprem enerjisi kolonda değil kiriş uçlarında sönümlenir.',
            takeawayEn: 'With ratio > 1.0, seismic energy dissipates in beam hinges rather than forming a column mechanism.',
          },
        ],
      };
    }

    default: {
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
      return {
        step: 16,
        hookTr: `Bölüm 12’de çift yüz OSB kaplamalı F1 ahşap perde panelin (2.8×2.4 m, 6 adet) kesme kapasitesi ve hold-down çekmesini 4 işlemde hesaplayalım.`,
        hookEn: `In Chapter 12, let’s compute shear capacity and hold-down uplift for an F1 double-sided OSB wall (2.8×2.4 m, 6 panels) in 4 steps.`,
        operations: [
          {
            id: 'op-16-1',
            tag: 'TBDY Denk. (12.3)',
            titleTr: 'Panel Boyut Katsayısı (ci)',
            titleEn: 'Panel Size Factor (ci)',
            questionTr: 'Panelin en/boy oranı kesme dayanımında azaltmaya yol açıyor mu?',
            questionEn: 'Does the panel’s width-to-height ratio reduce its shear capacity?',
            exampleSetupTr: `Panel genişliği li = 2.40 m ve yüksekliği h = 2.80 m. Denk. (12.3) ile boyut katsayısı ci bulunur.`,
            exampleSetupEn: `With panel width li = 2.40 m and height h = 2.80 m, we evaluate Eq. (12.3).`,
            latexFormula: 'c_i = \\min\\!\\left(1.0,\\; \\frac{2\\,l_i}{h}\\right)',
            latexSubstitution: `\\min\\!\\left(1.0,\\; \\frac{2 \\times 2.40}{2.80}\\right) = ${f2(timberRes.ciSizeFactor)}`,
            resultLabel: `ci = ${f2(timberRes.ciSizeFactor)}`,
            takeawayTr: 'Panel genişliği h/2’den büyükse ci = 1.00 olur; çok dar panellerde kapasite düşer.',
            takeawayEn: 'Panels wider than h/2 earn full ci = 1.00; narrow panels suffer a capacity reduction.',
          },
          {
            id: 'op-16-2',
            tag: 'TBDY Denk. (12.1)',
            titleTr: 'Birim Panel Karakteristik Kesmesi (vp)',
            titleEn: 'Unit Characteristic Panel Shear (vp)',
            questionTr: 'Çift yüz OSB kaplamalı duvarın 1 metresi kaç kN kesme taşır?',
            questionEn: 'How much characteristic shear per meter does the double-sided OSB wall carry?',
            exampleSetupTr: `Tek çivi dayanımı Fi = ${f2(timberRes.fiNailKN)} kN, kenar çivi aralığı s = 75 mm (0.075 m), çift yüz çarpanı 2.`,
            exampleSetupEn: `Single nail capacity is Fi = ${f2(timberRes.fiNailKN)} kN at edge spacing s = 0.075 m on both faces (×2).`,
            latexFormula: 'v_p = 2 \\cdot \\frac{F_i \\cdot c_i}{s}',
            latexSubstitution: `2 \\times \\frac{${f2(timberRes.fiNailKN)} \\times ${f2(timberRes.ciSizeFactor)}}{0.075} = ${f1(timberRes.vpCharKNperM)}\\text{ kN/m}`,
            resultLabel: `vp = ${f1(timberRes.vpCharKNperM)} kN/m`,
            takeawayTr: 'Ahşap perdelerde enerjiyi ahşap değil sünek çiviler (d ≤ 3.1 mm) sönümler; çivi aralığı kapasiteyi doğrudan yönetir.',
            takeawayEn: 'Ductile nails (d ≤ 3.1 mm) dissipate seismic energy; nail spacing directly controls wall strength.',
          },
          {
            id: 'op-16-3',
            tag: 'TBDY Denk. (12.2)',
            titleTr: 'Toplam Tasarım Kesme Dayanımı (Vpd)',
            titleEn: 'Total Design Shear Capacity (Vpd)',
            questionTr: '6 adet panelin malzeme katsayısı sonrası toplam tasarım gücü kaç kN olur?',
            questionEn: 'What is the total design shear capacity of all 6 panels after γM?',
            exampleSetupTr: `vp = ${f1(timberRes.vpCharKNperM)} kN/m, genişlik li = 2.40 m, adet n = 6 ve OSB malzeme katsayısı γM = 1.20.`,
            exampleSetupEn: `We multiply vp = ${f1(timberRes.vpCharKNperM)} kN/m by width 2.40 m and 6 panels, then divide by γM = 1.20.`,
            latexFormula: 'V_{pd} = \\frac{v_p \\cdot l_i \\cdot n}{\\gamma_M}',
            latexSubstitution: `\\frac{${f1(timberRes.vpCharKNperM)} \\times 2.40 \\times 6}{1.20} = ${f1(timberRes.vpdDesignKN)}\\text{ kN}`,
            resultLabel: `Vpd = ${f1(timberRes.vpdDesignKN)} kN`,
            takeawayTr: 'Toplam kesme kapasitesi bu kattaki deprem taban kesmesinden büyük olmalıdır.',
            takeawayEn: 'Total panel design capacity Vpd must exceed the story seismic shear demand.',
          },
          {
            id: 'op-16-4',
            tag: 'TBDY Denk. (12.4) · §12.3.3',
            titleTr: 'Hold-Down Ankraj Çekme Kuvveti (D·T)',
            titleEn: 'Amplified Hold-Down Uplift (D·T)',
            questionTr: 'Panelin devrilmemesi için köşe ankrajı kaç kN çekmeye göre seçilmelidir?',
            questionEn: 'What uplift force must the corner hold-down anchor resist to stop overturning?',
            exampleSetupTr: `Birim kesme talebi vd = ${f1(timberRes.vdDemandPerM)} kN/m, panel yüksekliği h = 2.80 m ve dayanım fazlalığı D = 2.0.`,
            exampleSetupEn: `With unit shear demand vd = ${f1(timberRes.vdDemandPerM)} kN/m, height h = 2.80 m, and overstrength D = 2.0:`,
            latexFormula: 'T = v_d \\cdot h, \\quad T_{\\text{ankraj}} = D \\cdot T',
            latexSubstitution: `T = ${f1(timberRes.vdDemandPerM)} \\times 2.80 = ${f1(timberRes.holdDownForceT)}\\text{ kN} \\Rightarrow D\\cdot T = ${f1(timberRes.holdDownAnchorDesignKN)}\\text{ kN}`,
            resultLabel: `D·T = ${f1(timberRes.holdDownAnchorDesignKN)} kN`,
            takeawayTr: 'Hold-down ankrajları gevrek kopmayı önlemek için D = 2.0 ile büyütülmüş çekme kuvvetine göre tasarlanır.',
            takeawayEn: 'Hold-downs are amplified by D = 2.0 so anchorage never fails brittlely before nails yield.',
          },
        ],
      };
    }
  }
}
