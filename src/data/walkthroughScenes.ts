import type { TbdyCalculationResult } from '../engine';
import type { Lang } from '../i18n/translations';

export type WalkthroughTarget = 'header' | 'guide' | 'stage' | 'handcalc' | 'quiz';

export interface WalkthroughScene {
  id: string;
  step: number;
  phase: 1 | 2 | 3 | 4 | 5;
  target: WalkthroughTarget;
  titleTr: string;
  titleEn: string;
  narrationTr: string;
  narrationEn: string;
  keyTakeawayTr: string;
  keyTakeawayEn: string;
  durationSec: number;
}

function estimateDuration(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(10, Math.min(26, Math.round(words / 2.2)));
}

export function buildWalkthroughScenes(
  result: TbdyCalculationResult,
  lang: Lang
): WalkthroughScene[] {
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
  const maxDriftPct = (
    Math.max(driftPDelta.maxDriftX, driftPDelta.maxDriftY) * 100
  ).toFixed(2);

  const raw: Omit<WalkthroughScene, 'durationSec'>[] = [
    {
      id: 'intro',
      step: 1,
      phase: 1,
      target: 'header',
      titleTr: 'Hoş Geldiniz: 5 Fazlı TBDY 2018 Mühendislik Yolculuğu',
      titleEn: 'Welcome: 5-Phase TBDY 2018 Engineering Journey',
      narrationTr: `Merhaba! Bu ders modunda ${location.name} konumunda, ${input.soilClass} zemin sınıfında yer alan ${input.stories} katlı ${input.concreteGrade}/${input.rebarGrade} betonarme binayı sıfırdan ele alıyoruz. Sismik analizden temel tasarımına, şantiye donatı kontrolünden beton dökümüne, 50 yıllık bakımdan hasar tespitine ve hatta Çelik ile Ahşap yapılara kadar 16 adımın tamamını canlı sayılarla adım adım inceleyeceğiz.`,
      narrationEn: `Welcome! In this guided lecture, we examine a ${input.stories}-story ${input.concreteGrade}/${input.rebarGrade} building in ${location.name} on ${input.soilClass} soil. Across 16 steps we cover seismic analysis, ductile detailing, foundation design, site pour QC, 50-year durability, post-earthquake assessment, plus Steel and Timber chapters.`,
      keyTakeawayTr: 'Sağ panelden herhangi bir parametreyi değiştirdiğinizde tüm anlatım ve el hesapları anında güncellenir.',
      keyTakeawayEn: 'Changing any parameter on the right panel updates all live numbers and hand calculations immediately.',
    },
    {
      id: 'step1-hazard',
      step: 1,
      phase: 1,
      target: 'stage',
      titleTr: 'Adım 1: AFAD Harita İvmeleri ve Zemin Büyütmesi',
      titleEn: 'Step 1: AFAD Map Accelerations & Soil Amplification',
      narrationTr: `${location.name} için DD-2 deprem düzeyinde referans kaya ivmeleri Ss = ${dd2.ss.toFixed(3)} ve S1 = ${dd2.s1.toFixed(3)} olarak okunur. ${input.soilClass} zemin sınıfı için Tablo 2.1 ve 2.2’den doğrusal enterpolasyonla Fs = ${dd2.fs.value.toFixed(3)} ve F1 = ${dd2.f1.value.toFixed(3)} bulunur. Çarpımları bize kısa periyot tasarım ivmesi SDS = ${dd2.sds.toFixed(3)} g ve 1 saniye ivmesi SD1 = ${dd2.sd1.toFixed(3)} g değerlerini verir.`,
      narrationEn: `For ${location.name} at DD-2, AFAD reference rock accelerations are Ss = ${dd2.ss.toFixed(3)} and S1 = ${dd2.s1.toFixed(3)}. Linearly interpolating Tables 2.1–2.2 for soil ${input.soilClass} yields Fs = ${dd2.fs.value.toFixed(3)} and F1 = ${dd2.f1.value.toFixed(3)}, giving SDS = ${dd2.sds.toFixed(3)} g and SD1 = ${dd2.sd1.toFixed(3)} g.`,
      keyTakeawayTr: 'Zemin yumuşadıkça (ZD–ZE) uzun periyot katsayısı F1 hızla büyür.',
      keyTakeawayEn: 'As soil softens (ZD–ZE), long-period factor F1 grows rapidly.',
    },
    {
      id: 'step1-handcalc',
      step: 1,
      phase: 1,
      target: 'handcalc',
      titleTr: 'El Hesabı Defteri & Kağıt-Kalem Pratiği',
      titleEn: 'Hand Calculation Pad & Paper Practice',
      narrationTr: `Her adımın altında bu sarı-çizgili mühendislik kağıdı yer alır. Burada tüm ara çarpımları ve birim dönüşümlerini hesap makinesiyle takip edebilirsiniz. İsterseniz "Çözümü Gizle" butonuna basıp önce kendiniz kağıt üzerinde çözün, sonra aşağıdaki "Kendin Hesapla" kutusuna sonucunuzu yazarak ±%3 toleransla kontrol edin.`,
      narrationEn: `Below every step sits this ruled engineering pad showing every intermediate step and unit conversion. Toggle "Hide Solution" to solve on paper first, then enter your result in the self-check box within ±3% tolerance.`,
      keyTakeawayTr: 'Üst bardaki "El Hesabı" butonuyla tüm 16 adımın yazdırılabilir sınav defterine ulaşabilirsiniz.',
      keyTakeawayEn: 'Open the full 16-step printable workbook anytime from the top bar.',
    },
    {
      id: 'step2-spectrum',
      step: 2,
      phase: 1,
      target: 'stage',
      titleTr: 'Adım 2: Tasarım Spektrumu ve Ra(T) Azaltması',
      titleEn: 'Step 2: Design Spectrum & Ra(T) Reduction',
      narrationTr: `Şimdi SDS ve SD1 değerleriyle yatay elastik tasarım spektrumunu çiziyoruz. Üst köşe periyodu TB = SD1 / SDS = ${dd2.tb.toFixed(3)} saniye, alt köşe periyodu TA = ${dd2.ta.toFixed(3)} saniyedir. Taşıyıcı sistemimizin R = ${seismicX.rEffective.toFixed(1)} ve D = ${classification.system.D.toFixed(1)} katsayılarıyla Ra(Tp) = ${seismicX.raBaseShear.toFixed(2)} bulunur ve azaltılmış tasarım ivmesi SaR = ${seismicX.saRBaseShear.toFixed(4)} g elde edilir.`,
      narrationEn: `From SDS and SD1 we construct the elastic spectrum with corner periods TA = ${dd2.ta.toFixed(3)} s and TB = ${dd2.tb.toFixed(3)} s. Using R = ${seismicX.rEffective.toFixed(1)} and D = ${classification.system.D.toFixed(1)}, Ra(Tp) = ${seismicX.raBaseShear.toFixed(2)}, yielding reduced spectral acceleration SaR = ${seismicX.saRBaseShear.toFixed(4)} g.`,
      keyTakeawayTr: 'T < TB bölgesinde azaltma R/I yerine D ile başlar; kısa periyotlu rijit binalar daha yüksek kuvvet görür.',
      keyTakeawayEn: 'Below TB, reduction starts from D rather than R/I, penalizing very stiff buildings.',
    },
    {
      id: 'step3-class',
      step: 3,
      phase: 1,
      target: 'stage',
      titleTr: 'Adım 3: BKS, DTS, BYS ve Taşıyıcı Sistem Seçimi',
      titleEn: 'Step 3: BKS, DTS, BYS & Structural System',
      narrationTr: `Binamızın toplam yüksekliği HN = ${classification.hn.toFixed(2)} metre. Bina Kullanım Sınıfı BKS = ${classification.bks} ve SDS = ${dd2.sds.toFixed(3)} g ile Deprem Tasarım Sınıfı DTS = ${classification.dts}, Bina Yükseklik Sınıfı ise BYS = ${classification.bys} çıkar. Seçili ${classification.system.id} taşıyıcı sistemi bu BYS ve DTS sınıfı için kontrol edilir.`,
      narrationEn: `With total height HN = ${classification.hn.toFixed(2)} m, BKS = ${classification.bks}, and SDS = ${dd2.sds.toFixed(3)} g, the building falls into DTS = ${classification.dts} and BYS = ${classification.bys}. System ${classification.system.id} is checked against Tablo 4.1 limits.`,
      keyTakeawayTr: 'DTS 1a ve 2a gibi kritik sınıflarda sınırlı sünek sistemlere izin verilmez.',
      keyTakeawayEn: 'Limited-ductility systems are prohibited in high-seismic DTS 1a/2a classes.',
    },
    {
      id: 'step4-mass',
      step: 4,
      phase: 1,
      target: 'stage',
      titleTr: 'Adım 4: Kat Deprem Kütlesi ve Çatlamış Rijitlik',
      titleEn: 'Step 4: Seismic Mass & Cracked Section Stiffness',
      narrationTr: `Deprem hesabında sabit yüklerin tamamı ile hareketli yüklerin n = ${massStiffness.nLive.toFixed(2)} oranı toplanır. Binamızın toplam deprem ağırlığı W = ${massStiffness.totalWeight.toFixed(0)} kN, kütlesi mt = ${massStiffness.totalMass.toFixed(1)} tondur. Tablo 4.2 gereği betonarme elemanlar çatlamış kesit olarak modellenir: kolonlarda 0.70·EI, kirişlerde 0.35·EI alınır.`,
      narrationEn: `Seismic weight combines full dead load plus n = ${massStiffness.nLive.toFixed(2)} of live load, totaling W = ${massStiffness.totalWeight.toFixed(0)} kN (mt = ${massStiffness.totalMass.toFixed(1)} t). Per Table 4.2, cracked stiffness uses 0.70·EI for columns and 0.35·EI for beams.`,
      keyTakeawayTr: 'Çatlamış rijitlik kullanılmadığında periyot yapay olarak kısa, ötelemeler ise olduğundan küçük çıkar.',
      keyTakeawayEn: 'Omitting cracked stiffness artificially shortens periods and underestimates drifts.',
    },
    {
      id: 'step5-period',
      step: 5,
      phase: 1,
      target: 'stage',
      titleTr: 'Adım 5: Rayleigh Periyodu ve 1.4·TpA Üst Sınırı',
      titleEn: 'Step 5: Rayleigh Period & 1.4·TpA Upper Cap',
      narrationTr: `Fiktif yükler altındaki yerdeğiştirmelerden Rayleigh formülüyle X yönü hakim periyodu Tp = ${seismicX.tpRayleigh.toFixed(3)} saniye hesaplanır. Yönetmelik §4.7.3.2, eşdeğer deprem yükü yönteminde periyodun ampirik sınır olan 1.4·TpA = ${seismicX.tpLimit.toFixed(3)} saniyeyi aşmasına izin vermez; böylece taban kesme kuvvetinin aşırı düşmesi engellenir.`,
      narrationEn: `Using Rayleigh’s quotient, the X-direction period is Tp = ${seismicX.tpRayleigh.toFixed(3)} s. Section 4.7.3.2 caps the base-shear period at 1.4·TpA = ${seismicX.tpLimit.toFixed(3)} s to prevent unconservative force reductions.`,
      keyTakeawayTr: 'Dikkat: Taban kesmede sınırlı Tp kullanılırken, öteleme hesabında (§4.9.1.1) üst sınırsız gerçek Tp kullanılır.',
      keyTakeawayEn: 'Note: Base shear uses capped Tp, while drift checks (§4.9.1.1) use uncapped Tp.',
    },
    {
      id: 'step6-forces',
      step: 6,
      phase: 1,
      target: 'stage',
      titleTr: 'Adım 6: Eşdeğer Taban Kesme VtE ve Perde Payı',
      titleEn: 'Step 6: Equivalent Base Shear VtE & Wall Share',
      narrationTr: `Kütle ve azaltılmış spektral ivmenin çarpımıyla X yönü taban kesme kuvveti VtE = ${seismicX.vte.toFixed(0)} kN bulunur; bu değer asla 0.04·mt·I·SDS·g alt sınırının (${seismicX.vteMin.toFixed(0)} kN) altına düşemez. Yüksek mod etkisini yansıtmak için en üst kata ΔFNE = ${seismicX.deltaFNE.toFixed(1)} kN ek kuvvet uygulanır ve perdelerin devrilme momenti payı denetlenir.`,
      narrationEn: `Multiplying mass by SaR gives X-direction base shear VtE = ${seismicX.vte.toFixed(0)} kN, bounded below by the 0.04·mt·I·SDS·g floor (${seismicX.vteMin.toFixed(0)} kN). Extra top force ΔFNE = ${seismicX.deltaFNE.toFixed(1)} kN accounts for higher modes, and wall overturning share is verified.`,
      keyTakeawayTr: 'Yüklerin üçgen dağılımı nedeniyle üst katlara çıktıkça kat kesme kuvveti düşer ama göreli ötelemeler kritikleşebilir.',
      keyTakeawayEn: 'Triangular force distribution concentrates overturning demands at the base while top whip adds ΔFNE.',
    },
    {
      id: 'step7-irreg',
      step: 7,
      phase: 2,
      target: 'stage',
      titleTr: 'Adım 7: A1–B3 Planda ve Düşeyde Düzensizlikler',
      titleEn: 'Step 7: Plan & Vertical Irregularities (A1–B3)',
      narrationTr: `Burada binanın burulma ve düşey süreklilik sağlığını ölçüyoruz. En büyük burulma katsayısı ηbi = ${irregularities.maxEtaB.toFixed(2)}, en küçük B1 zayıf kat oranı ηci = ${irregularities.minEtaC.toFixed(2)} ve B2 yumuşak kat oranı ηki = ${irregularities.maxEtaK.toFixed(2)} olarak hesaplanmıştır. Zayıf kat oranı 0.80’in altına düşerse R katsayısı düşürülür; 0.60’ın altı ise kesinlikle yasaktır.`,
      narrationEn: `Here we screen torsional and vertical irregularities: max torsion factor ηbi = ${irregularities.maxEtaB.toFixed(2)}, min B1 weak-story ratio ηci = ${irregularities.minEtaC.toFixed(2)}, and B2 soft-story ratio ηki = ${irregularities.maxEtaK.toFixed(2)}. Values below 0.80 penalize R, and below 0.60 are prohibited.`,
      keyTakeawayTr: 'Zemin katta dolgu duvarları kaldırıp ticari dükkan açmak B1 ve B2 düzensizliğinin bir numaralı sebebidir.',
      keyTakeawayEn: 'Removing ground-floor infill walls for retail storefronts is the top cause of B1/B2 failures.',
    },
    {
      id: 'step8-drift',
      step: 8,
      phase: 2,
      target: 'stage',
      titleTr: 'Adım 8: Göreli Kat Ötelemesi, P-Delta ve Deprem Derzi',
      titleEn: 'Step 8: Interstory Drift, P-Delta & Seismic Joint',
      narrationTr: `Can güvenliği ve dolgu duvar hasarının kontrolü için DD-3/DD-2 spektral oranı λ = ${driftPDelta.lambdaX.toFixed(3)} ile ölçeklenen maksimum göreli kat ötelemesi %${maxDriftPct} olarak bulunmuştur. İkinci mertebe P-Delta göstergesi θ_II = ${driftPDelta.maxThetaX.toFixed(3)} ve komşu binayla çarpışmayı önleyen minimum deprem derzi ${driftPDelta.seismicJointRequiredMm.toFixed(0)} mm olarak denetlenir.`,
      narrationEn: `Scaled by λ = ${driftPDelta.lambdaX.toFixed(3)}, the governing interstory drift is ${maxDriftPct}%. Second-order P-Delta index θ_II = ${driftPDelta.maxThetaX.toFixed(3)} and minimum seismic joint gap ${driftPDelta.seismicJointRequiredMm.toFixed(0)} mm are checked.`,
      keyTakeawayTr: 'Esnek derzli dolgu duvar kullanıldığında izin verilen öteleme sınırı iki katına (%1.6) çıkabilir.',
      keyTakeawayEn: 'Flexible-jointed infill details double the allowable drift limit from 0.8% to 1.6%.',
    },
    {
      id: 'step9-rc',
      step: 9,
      phase: 2,
      target: 'stage',
      titleTr: 'Adım 9: Bölüm 7 Sünek Donatı & Kapasite Tasarımı',
      titleEn: 'Step 9: Chapter 7 Ductile Detailing & Capacity Design',
      narrationTr: `Şimdi kesitlerin içine giriyoruz. Kolon eksenel basınç oranı ${(rcDetailing.column.axialRatio * 100).toFixed(1)}% (sınır %40) ve Güçlü Kolon / Zayıf Kiriş oranı ${rcDetailing.column.scwbRatio.toFixed(2)} olarak hesaplandı. Kiriş kapasite kesmesi Ve = ${rcDetailing.beam.ve.toFixed(1)} kN ve kolon-kiriş birleşim kesmesi Ve = ${rcDetailing.joint.ve.toFixed(0)} kN değerleriyle gevrek kesme kırılması önlenir.`,
      narrationEn: `Now we enter member capacity design: column axial ratio is ${(rcDetailing.column.axialRatio * 100).toFixed(1)}% (limit 40%) and Strong-Column/Weak-Beam ratio is ${rcDetailing.column.scwbRatio.toFixed(2)}. Beam capacity shear Ve = ${rcDetailing.beam.ve.toFixed(1)} kN and joint shear Ve = ${rcDetailing.joint.ve.toFixed(0)} kN prevent brittle failure.`,
      keyTakeawayTr: 'Kapasite tasarımının özü: Önce kiriş uçları sünekçe aksın, kolonlar ve birleşimler asla kesmeden kırılmasın.',
      keyTakeawayEn: 'Capacity design core: beams yield ductilely while columns and joints never fail in shear.',
    },
    {
      id: 'step10-found',
      step: 10,
      phase: 2,
      target: 'stage',
      titleTr: 'Adım 10: Bölüm 16 Radye Temel ve Zemin Güvenliği',
      titleEn: 'Step 10: Chapter 16 Mat Foundation & Geotechnics',
      narrationTr: `Üst yapı yükleri ${foundation.bf.toFixed(1)} × ${foundation.lf.toFixed(1)} m boyutundaki radye temele aktarılır. Maksimum taban basıncı qmax = ${foundation.qMax.toFixed(1)} kPa olup tasarım taşıma gücü qt = ${foundation.qtDesign.toFixed(1)} kPa ile karşılaştırılır. Kayma güvenliği, kolon zımbalama dayanımı ve kumlu zeminde sıvılaşma tahkiki de aynı ekranda doğrulanır.`,
      narrationEn: `Superstructure loads transfer to the ${foundation.bf.toFixed(1)} × ${foundation.lf.toFixed(1)} m mat foundation. Peak bearing pressure qmax = ${foundation.qMax.toFixed(1)} kPa is checked against qt = ${foundation.qtDesign.toFixed(1)} kPa, alongside sliding, punching shear, and liquefaction screening.`,
      keyTakeawayTr: 'Temel devrilme momenti altında taban gerilmesinin negatif (çekme/kalkma) çıkmaması esastır.',
      keyTakeawayEn: 'Avoid foundation uplift under overturning moments to keep bearing contact stable.',
    },
    {
      id: 'step11-site',
      step: 11,
      phase: 3,
      target: 'stage',
      titleTr: 'Adım 11: Şantiye Kalıp, Donatı & Döküm Öncesi Kontrol',
      titleEn: 'Step 11: Site Rebar Detailing & Pre-Pour Inspection',
      narrationTr: `Faz III ile ofisten şantiyeye çıkıyoruz! Kağıt üzerinde mükemmel tasarlanan bir proje, şantiyede 135 derecelik etriye kancası yapılmazsa veya kolon bindirmeleri orta 1/3 bölge yerine mafsal bölgesine konursa depremde yıkılır. Bu adımda etriye kanca boyunu, paspayı takozlarını ve döküm öncesi teslim tutanağını etkileşimli olarak kontrol ediyoruz.`,
      narrationEn: `Phase III takes us to the job site! Even a flawless design fails if 135° stirrup hooks are omitted or column lap splices land in plastic hinge zones instead of the middle third. Inspect field hooks, spacers, and the pre-pour checklist here.`,
      keyTakeawayTr: 'Boyuna donatıya punta kaynağı yapmak çeliği gevrekleştirir ve TBDY §7.2.8’de yasaktır.',
      keyTakeawayEn: 'Tack-welding main rebar embrittles ductile steel and is strictly forbidden.',
    },
    {
      id: 'step12-pour',
      step: 12,
      phase: 3,
      target: 'stage',
      titleTr: 'Adım 12: Beton Dökümü, Vibratör, Kür & TS EN 206',
      titleEn: 'Step 12: Concrete Pour, Vibration, Curing & TS EN 206',
      narrationTr: `Beton mikseri sahaya geldiğinde iş bitmez, asıl kalite kontrol burada başlar. Sıcak ve rüzgarlı havada Menzel buharlaşma hızı 1.0 kg/m²/saat’i geçerse plastik rötre çatlakları oluşur. Vibratör şişesi tabakalar arası 50 cm aralıkla dik daldırılmalı, 7 gün kür yapılmalı ve 28 günlük EBİS küpleri fck+4 / fck-4 kriterini sağlamalıdır.`,
      narrationEn: `When the ready-mix truck arrives, quality control begins. If Menzel evaporation exceeds 1.0 kg/m²/h, plastic shrinkage cracks form. Immerse pokers vertically every 50 cm, cure for at least 7 days, and verify 28-day EBİS cubes against fck+4 / fck-4.`,
      keyTakeawayTr: 'Şantiyede vibratör kolaylığı için betona su eklemek su/çimento oranını bozar ve dayanımı düşürür.',
      keyTakeawayEn: 'Adding water on site ruins the w/c ratio and permanently cuts concrete strength.',
    },
    {
      id: 'step13-durability',
      step: 13,
      phase: 3,
      target: 'stage',
      titleTr: 'Adım 13: 50 Yıllık Durabilite, Korozyon ve Bakım',
      titleEn: 'Step 13: 50-Year Durability, Corrosion & Maintenance',
      narrationTr: `Deprem dayanımı sadece yapıldığı gün değil, 50 yıllık servis ömrü boyunca korunmalıdır. Çevre etki sınıfına göre (örneğin kıyı ortamı XS1) karbonatlaşma derinliği zamanın kareköküyle ilerler. Yetersiz paspayı donatı korozyonuna yol açar; burada korozyon başlangıç yılını ve periyodik bakım takvimini hesaplıyoruz.`,
      narrationEn: `Seismic capacity must survive a 50-year service life. Depending on exposure class (e.g., coastal XS1), carbonation progresses with the square root of time. Insufficient cover leads to rebar corrosion; here we project depassivation year and plan maintenance.`,
      keyTakeawayTr: 'Paspayı 25 mm yerine 40 mm yapıldığında korozyon başlangıç ömrü 2.5 kattan fazla uzar (t ∝ c²).',
      keyTakeawayEn: 'Increasing cover from 25 mm to 40 mm more than doubles corrosion-free life (t ∝ c²).',
    },
    {
      id: 'step14-damage',
      step: 14,
      phase: 4,
      target: 'stage',
      titleTr: 'Adım 14: Bölüm 15 Mevcut Bina, Karot & Hasar Tespiti',
      titleEn: 'Step 14: Chapter 15 Core Stats & Post-Earthquake Damage',
      narrationTr: `Faz IV’te mevcut binaların değerlendirilmesi ve deprem sonrası hasar tespiti yer alır. Alınan karotlarda en düşük değer kalanların ortalamasının %75’inin altındaysa sapan numune olarak elenir ve fcm = max(ort−σ, 0.85·ort) hesaplanır. Ayrıca gevrek kesme çatlakları ile sünek eğilme çatlaklarını sahada nasıl ayırt edeceğinizi görürsünüz.`,
      narrationEn: `Phase IV covers existing buildings and post-earthquake damage assessment. Core samples below 75% of the remaining mean are excluded as outliers before computing fcm = max(mean−σ, 0.85·mean). You also diagnose ductile flexural vs brittle shear damage.`,
      keyTakeawayTr: 'Tek bir gevrek kesme hasarlı düşey eleman dahi binayı Bölüm 15’e göre Göçme durumuna düşürebilir.',
      keyTakeawayEn: 'Even one brittle shear failure in a vertical member can push a building to Collapse state.',
    },
    {
      id: 'step15-steel',
      step: 15,
      phase: 5,
      target: 'stage',
      titleTr: 'Adım 15: Bölüm 9 Çelik Yapılar (C11–C31)',
      titleEn: 'Step 15: Chapter 9 Steel Structures (C11–C31)',
      narrationTr: `Faz V’te betonarme dışındaki iki ana yapı tipini inceliyoruz. Bölüm 9’da çelik çerçevelerde olası akma dayanımı Ry·Fy, Tablo 9.3 yerel burkulma narinlik sınırları, kiriş yanal destek aralığı Lb,max ve Güçlü Kolon / Zayıf Kiriş oranı etkileşimli profil seçimiyle canlı hesaplanır.`,
      narrationEn: `Phase V explores non-RC systems. In Chapter 9, steel moment frames check expected yield Ry·Fy, Table 9.3 local buckling compactness, lateral-torsional bracing spacing Lb,max, and Strong-Column / Weak-Beam ratios interactively.`,
      keyTakeawayTr: 'Yüksek sünek çelik sistemlerde (C11) başlık narinliği 0.30√(E/Fy) sınırını aşamaz.',
      keyTakeawayEn: 'High-ductility steel frames (C11) require flange slenderness ≤ 0.30√(E/Fy).',
    },
    {
      id: 'step16-timber',
      step: 16,
      phase: 5,
      target: 'stage',
      titleTr: 'Adım 16: Bölüm 12 Ahşap Yapılar (F1/F2 Paneller)',
      titleEn: 'Step 16: Chapter 12 Timber Structures (F1/F2 Shear Walls)',
      narrationTr: `Son adım olan Bölüm 12’de ahşap perde panelleri tasarlıyoruz. Alçı panel taşıyıcı kabul edilmez; OSB veya kontrplak kaplamada narinlik bo/t ≤ 100 ve sünek çivi çapı d ≤ 3.1 mm olmalıdır. Denklem (12.1–12.4) ile panel kesme kapasitesi Vpd ve D katsayısıyla büyütülmüş Hold-Down ankraj çekmesi hesaplanır.`,
      narrationEn: `In Step 16 (Chapter 12), we design sheathed timber shear walls. Gypsum board is banned for lateral resistance; OSB/plywood must satisfy bo/t ≤ 100 and ductile nails d ≤ 3.1 mm. Equations (12.1–12.4) yield panel shear Vpd and D-amplified hold-down uplift.`,
      keyTakeawayTr: 'Ahşap perde panellerde süneklik panellerin kendisinden değil, ince çivilerin (d ≤ 3.1 mm) eğilmesinden gelir.',
      keyTakeawayEn: 'Timber wall ductility comes from ductile bending of slender nails (d ≤ 3.1 mm), not brittle wood.',
    },
    {
      id: 'outro',
      step: 16,
      phase: 5,
      target: 'quiz',
      titleTr: 'Tebrikler! Sıra Sizde: Kavram Kontrolü & El Hesabı',
      titleEn: 'Wrap-Up: Concept Quiz & Full Workbook',
      narrationTr: `Tüm 16 adımın canlı anlatımını tamamladınız! Artık her adımın altındaki "Kendin Hesapla" el hesabı kutularını ve "Kısa Kavram Kontrolü" sorularını çözerek 16/16 ustalığa ulaşabilir, üst bardan Uygunluk Raporu ile El Hesabı Defteri’ni PDF olarak yazdırabilirsiniz.`,
      narrationEn: `You have completed the full 16-step guided tour! Solve the "Solve by Hand" boxes and "Concept Check" quizzes in each step to reach 16/16 mastery, and print your Compliance Report or Hand Calculation Workbook anytime.`,
      keyTakeawayTr: 'İyi mühendislik hem yazılıma hem de el hesabına aynı anda hakim olmaktır.',
      keyTakeawayEn: 'Great engineering means mastering both software output and hand-calculation physics.',
    },
  ];

  return raw.map((item) => ({
    ...item,
    durationSec: estimateDuration(lang === 'tr' ? item.narrationTr : item.narrationEn),
  }));
}
