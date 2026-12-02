export type Lang = 'en' | 'tr';

export interface PhaseMeta {
  id: 1 | 2 | 3 | 4 | 5;
  titleTr: string;
  titleEn: string;
}

export const PHASES_META: PhaseMeta[] = [
  { id: 1, titleTr: 'FAZ I · Sismik Analiz', titleEn: 'PHASE I · Seismic Analysis' },
  { id: 2, titleTr: 'FAZ II · Tasarım & Temel', titleEn: 'PHASE II · Design & Foundation' },
  { id: 3, titleTr: 'FAZ III · Şantiye, Döküm & Bakım', titleEn: 'PHASE III · Site, Pour & Care' },
  { id: 4, titleTr: 'FAZ IV · Hasar Tespiti & Bölüm 15', titleEn: 'PHASE IV · Damage & Ch. 15' },
  { id: 5, titleTr: 'FAZ V · Çelik & Ahşap Yapılar', titleEn: 'PHASE V · Steel & Timber' },
];

export interface StepMeta {
  id: number;
  phase: 1 | 2 | 3 | 4 | 5;
  titleEn: string;
  titleTr: string;
  clause: string;
  leadEn: string;
  leadTr: string;
}

export const STEPS_META: StepMeta[] = [
  {
    id: 1,
    phase: 1,
    titleEn: 'Location & Soil Hazard',
    titleTr: 'Konum & Zemin Tehlikesi',
    clause: '§2.2 – §2.3.3, Tablo 2.1–2.2',
    leadEn:
      'Select a Turkish location and local soil class (ZA–ZF) to obtain AFAD TDTH map spectral accelerations (Ss, S1) and linearly interpolate site amplification factors Fs and F1.',
    leadTr:
      'Türkiye’den bir konum ve yerel zemin sınıfı (ZA–ZF) seçerek AFAD TDTH harita spektral ivmelerini (Ss, S1) ve yerel zemin etki katsayılarını (Fs, F1) doğrusal enterpolasyonla belirleyin.',
  },
  {
    id: 2,
    phase: 1,
    titleEn: 'Design Spectra & Reduction',
    titleTr: 'Tasarım Spektrumları & Azaltma',
    clause: '§2.3.4–2.3.5, §4.4.1, Ek 4A',
    leadEn:
      'Construct horizontal/vertical elastic design spectra Sae(T), SaeD(T), displacement spectrum Sde(T), and the period-dependent seismic load reduction factor Ra(T).',
    leadTr:
      'Yatay/düşey elastik tasarım spektrumlarını Sae(T), SaeD(T), yerdeğiştirme spektrumunu Sde(T) ve periyoda bağlı deprem yükü azaltma katsayısı Ra(T)’yı oluşturun.',
  },
  {
    id: 3,
    phase: 1,
    titleEn: 'Building Classification',
    titleTr: 'Bina Sınıflandırma & Sistem',
    clause: '§3.1–3.5, Tablo 3.1–3.4, Tablo 4.1',
    leadEn:
      'Determine Building Use Class (BKS), Importance Factor (I), Seismic Design Class (DTS), Height Class (BYS), Performance Objective, and verify Structural System eligibility.',
    leadTr:
      'Bina Kullanım Sınıfı (BKS), Bina Önem Katsayısı (I), Deprem Tasarım Sınıfı (DTS), Bina Yükseklik Sınıfı (BYS) ve Taşıyıcı Sistem (R, D) uygunluğunu belirleyin.',
  },
  {
    id: 4,
    phase: 1,
    titleEn: 'Seismic Mass & Stiffness',
    titleTr: 'Deprem Kütlesi & Etkin Rijitlik',
    clause: '§4.5.8–4.5.9, Tablo 4.2–4.3, §4.4.4',
    leadEn:
      'Assemble seismic story masses wi = Gi + n·Qi (+0.3S at roof), apply cracked effective section stiffness multipliers (Tablo 4.2), and form seismic load combinations.',
    leadTr:
      'Kat deprem kütlelerini wi = Gi + n·Qi (çatıda +0.3S) hesaplayın, çatlamış etkin kesit rijitliği çarpanlarını (Tablo 4.2) uygulayın ve deprem yük birleşimlerini kurun.',
  },
  {
    id: 5,
    phase: 1,
    titleEn: 'Period & Modal Analysis',
    titleTr: 'Periyot & Modal Analiz',
    clause: '§4.6, §4.7.3, §4.8, Tablo 4.4',
    leadEn:
      'Compute the fundamental period Tp via Rayleigh’s method (Eq. 4.26), compare against the 1.4·TpA upper cap (§4.7.3.2), and animate true coupled wall-frame mode shapes.',
    leadTr:
      'Rayleigh yöntemiyle (Denk. 4.26) hakim doğal titreşim periyodunu Tp hesaplayın, 1.4·TpA üst sınırıyla karşılaştırın ve bağlı perde-çerçeve mod şekillerini inceleyin.',
  },
  {
    id: 6,
    phase: 1,
    titleEn: 'Seismic Forces & Wall Split',
    titleTr: 'Deprem Yükleri & Perde Payı',
    clause: '§4.7.1–4.7.2, §4.3.2.4, §4.3.4.5',
    leadEn:
      'Compute total equivalent base shear VtE (with 0.04·mt·I·SDS·g minimum), distribute ΔFNE and FiE across stories, and check shear wall overturning moment share ΣM_DEV / M_0.',
    leadTr:
      'Toplam eşdeğer taban kesme kuvveti VtE’yi (0.04·mt·I·SDS·g alt sınırı ile) hesaplayın, ΔFNE ve FiE’yi katlara dağıtın ve perde devrilme momenti oranını kontrol edin.',
  },
  {
    id: 7,
    phase: 2,
    titleEn: 'Irregularities (A1–B3)',
    titleTr: 'Düzensizlik Kontrolleri (A1–B3)',
    clause: '§3.6, Tablo 3.6, §4.7.4',
    leadEn:
      'Evaluate plan (A1 Torsion, A2 Slab Opening, A3 Projections) and vertical (B1 Weak Story, B2 Soft Story, B3 Discontinuity) irregularities and their R/eccentricity penalties.',
    leadTr:
      'Planda (A1 Burulma, A2 Döşeme, A3 Çıkıntı) ve düşeyde (B1 Zayıf Kat, B2 Yumuşak Kat, B3 Süreksizlik) düzensizlikleri ve R/dışmerkezlik yaptırımlarını denetleyin.',
  },
  {
    id: 8,
    phase: 2,
    titleEn: 'Drift, P-Delta & Seismic Joint',
    titleTr: 'Göreli Öteleme, P-Delta & Derz',
    clause: '§4.9.1 – §4.9.3',
    leadEn:
      'Verify effective interstory drift using uncapped Tp and no 0.04 floor (§4.9.1.1), check second-order P-Delta stability θ_II,i, and size the minimum seismic joint gap.',
    leadTr:
      'Üst sınırsız Tp ve 0.04 tabansız hesapla (§4.9.1.1) etkin göreli kat ötelemelerini, P-Delta ikinci mertebe göstergesini θ_II,i ve deprem derzi boşluğunu kontrol edin.',
  },
  {
    id: 9,
    phase: 2,
    titleEn: 'RC Ductile Detailing',
    titleTr: 'Betonarme Sünek Tasarım',
    clause: 'Bölüm 7 (§7.3 – §7.6)',
    leadEn:
      'Perform capacity design and detailing checks for High-Ductility Column (§7.3), Beam (§7.4), Beam-Column Joint (§7.5), and Shear Wall (§7.6) with scaled rebar drawings.',
    leadTr:
      'Süneklik düzeyi yüksek Kolon (§7.3), Kiriş (§7.4), Birleşim Bölgesi (§7.5) ve Perde (§7.6) için kapasite tasarımı ve donatı detaylandırma kontrollerini yapın.',
  },
  {
    id: 10,
    phase: 2,
    titleEn: 'Foundation & Geotechnics',
    titleTr: 'Temel & Zemin Tasarımı',
    clause: 'Bölüm 16 (§16.6 – §16.8)',
    leadEn:
      'Check mat foundation bearing pressure (qk/1.4), horizontal sliding (tanδ=0.6), column punching shear (TS 500), and soil liquefaction screening (§16.6).',
    leadTr:
      'Radye temel taban basıncı (qk/1.4), yatayda kayma (tanδ=0.6), kolon zımbalama (TS 500) ve zemin sıvılaşma (§16.6) kontrollerini gerçekleştirin.',
  },
  {
    id: 11,
    phase: 3,
    titleEn: 'Site Rebar & Pre-Pour QC',
    titleTr: 'Kalıp, Donatı & Döküm Öncesi',
    clause: '§7.2.7 – §7.2.8 & TS EN 13670',
    leadEn:
      'Master field execution details: 135° seismic hooks, middle-third column lap splices, beam anchorage, tack-weld bans, and run the pre-pour site sign-off checklist.',
    leadTr:
      'Şantiye uygulama detaylarını (135° deprem etriyesi, orta 1/3 kolon bindirmesi, kenetlenme, kaynak yasağı) öğrenin ve döküm öncesi teslim kontrolünü yapın.',
  },
  {
    id: 12,
    phase: 3,
    titleEn: 'Concrete Pour, Cure & EBİS',
    titleTr: 'Beton Dökümü, Kür & TS EN 206',
    clause: 'TS EN 206, TS EN 13670, EBİS',
    leadEn:
      'Simulate pouring weather (Menzel evaporation), internal poker vibration, curing & formwork stripping schedules, and evaluate 28-day TS EN 206 cube conformity.',
    leadTr:
      'Döküm hava koşullarını (Menzel buharlaşma), vibratör yerleşimini, kür/kalıp söküm sürelerini ve TS EN 206 / EBİS 28 günlük numune kabul kriterlerini uygulayın.',
  },
  {
    id: 13,
    phase: 3,
    titleEn: 'Durability & Maintenance',
    titleTr: 'Yapı Bakımı & Durabilite',
    clause: 'TS EN 206 & TS 500 Durabilite',
    leadEn:
      'Project carbonation depth and chloride corrosion initiation over a 50–75 year service life by exposure class (XC1–XS3) and plan periodic structural maintenance.',
    leadTr:
      'Çevre etki sınıfına (XC1–XS3) ve paspayına göre 50–75 yıllık karbonatlaşma/korozyon ömrünü hesaplayın ve periyodik yapı bakım takvimini yönetin.',
  },
  {
    id: 14,
    phase: 4,
    titleEn: 'Existing Building & Damage',
    titleTr: 'Hasar Tespiti & Güçlendirme',
    clause: 'Bölüm 15 (§15.2 – §15.10)',
    leadEn:
      'Determine Chapter 15 Knowledge Level & core sample statistics (75% outlier rule), diagnose post-earthquake damage patterns (§15.8), and select retrofitting methods.',
    leadTr:
      'Bölüm 15 Bilgi Düzeyi ve karot istatistiğini (%75 sapan kuralı) hesaplayın, deprem sonrası hasar anatomisini (§15.8) okuyun ve güçlendirme yöntemini seçin.',
  },
  {
    id: 15,
    phase: 5,
    titleEn: 'Steel Structures (Ch. 9)',
    titleTr: 'Çelik Yapılar (Bölüm 9)',
    clause: 'Tablo 4.1(C) & Bölüm 9',
    leadEn:
      'Explore steel seismic design (C11–C31), expected yield Ry·Fy (Table 9.2), local buckling compactness (Table 9.3), lateral bracing Lb, and Strong-Column / Weak-Beam (§9.3.2).',
    leadTr:
      'Çelik taşıyıcı sistemleri (C11–C31), olası akma dayanımını Ry·Fy (Tablo 9.2), yerel burkulma narinliğini (Tablo 9.3), yanal destek Lb’yi ve Güçlü Kolon/Zayıf Kiriş (§9.3.2) kuralını inceleyin.',
  },
  {
    id: 16,
    phase: 5,
    titleEn: 'Timber Structures (Ch. 12)',
    titleTr: 'Ahşap Yapılar (Bölüm 12)',
    clause: 'Tablo 4.1(F) & Bölüm 12',
    leadEn:
      'Design sheathed timber shear panels (F1–F2), check sheathing thickness & slenderness (bo/t ≤ 100), ductile nail limits (d ≤ 3.1 mm), Eq. (12.1–12.4) shear, and D·T hold-downs.',
    leadTr:
      'Kaplamalı ahşap perde panelleri (F1–F2), kaplama narinliğini (bo/t ≤ 100), sünek çivi sınırlarını (d ≤ 3.1 mm), Denk. (12.1–12.4) kesme dayanımını ve D·T hold-down ankrajlarını tasarlayın.',
  },
];

export const UI_TEXT = {
  en: {
    appTitle: 'TBDY 2018 Studio',
    appSub: 'Interactive RC Seismic Design & Teaching Workbench',
    parameters: 'Parameters',
    fullReport: 'Compliance Report',
    printReport: 'Print / PDF',
    close: 'Close',
    prevStep: 'Previous Step',
    nextStep: 'Next Step',
    whyMatters: 'Why TBDY 2018 requires this',
    pass: 'PASS',
    warn: 'WARN',
    fail: 'FAIL',
    dirX: 'X-Direction',
    dirY: 'Y-Direction',
    story: 'Story',
    checkKnowledge: 'Quick Concept Check',
    submitAnswer: 'Check Reasoning',
    corePrinciple: 'Core Principle',
    scenarioLabel: 'What-If Scenarios:',
    auditTitle: 'TBDY 2018 Compliance Audit Summary',
    jumpToStep: 'Go to Step',
    handCalc: 'Hand Calcs',
    guidedTour: 'Guided Walkthrough',
    explainThisStep: 'Narrate Step',
  },
  tr: {
    appTitle: 'TBDY 2018 Stüdyosu',
    appSub: 'Etkileşimli Betonarme Deprem Tasarımı & Eğitim Ortamı',
    parameters: 'Parametreler',
    fullReport: 'Uygunluk Raporu',
    printReport: 'Yazdır / PDF',
    close: 'Kapat',
    prevStep: 'Önceki Adım',
    nextStep: 'Sonraki Adım',
    whyMatters: 'TBDY 2018 bunu neden ister?',
    pass: 'UYGUN',
    warn: 'UYARI',
    fail: 'YETERSİZ',
    dirX: 'X-Doğrultusu',
    dirY: 'Y-Doğrultusu',
    story: 'Kat',
    checkKnowledge: 'Kısa Kavram Kontrolü',
    submitAnswer: 'Cevabı Kontrol Et',
    corePrinciple: 'Temel İlke',
    scenarioLabel: 'Senaryolar:',
    auditTitle: 'TBDY 2018 Uygunluk Denetim Özeti',
    jumpToStep: 'Adıma Git',
    handCalc: 'El Hesabı',
    guidedTour: 'Video Gibi Anlat',
    explainThisStep: 'Bu Adımı Anlat',
  },
} as const;
