export interface StepTeachingGuide {
  conceptTr: string;
  conceptEn: string;
  workflowTr: string[];
  workflowEn: string[];
  pitfallsTr: string[];
  pitfallsEn: string[];
}

export const TEACHING_GUIDES: Record<number, StepTeachingGuide> = {
  1: {
    conceptTr:
      'Deprem yükü hesabı binanın bulunduğu koordinattaki anakaya ivmeleri (Ss, S1) ve üst 30 m zemin profilinin (Tablo 16.1) bu dalgaları nasıl büyüttüğüyle başlar.',
    conceptEn:
      'Seismic design begins with bedrock spectral accelerations (Ss, S1) at the site coordinate and how the upper 30 m soil profile amplifies or damps them.',
    workflowTr: [
      'AFAD TDTH üzerinden DD-1, DD-2, DD-3, DD-4 düzeyleri için Ss ve S1 değerlerini al.',
      'Zemin sınıfına (ZA–ZF) göre Tablo 2.1 (Fs) ve Tablo 2.2 (F1) üzerinden doğrusal enterpolasyon yap.',
      'SDS = Ss·Fs ve SD1 = S1·F1 ile tasarım spektral ivme katsayılarını belirle.',
    ],
    workflowEn: [
      'Obtain Ss and S1 for DD-1 through DD-4 from AFAD TDTH.',
      'Linearly interpolate Fs (Table 2.1) and F1 (Table 2.2) for the site soil class (ZA–ZF).',
      'Compute design spectral accelerations SDS = Ss·Fs and SD1 = S1·F1.',
    ],
    pitfallsTr: [
      'ZF zeminlerde Tablo 2.1–2.2 kullanılamaz; §16.5’e göre sahaya özel zemin davranış analizi şarttır.',
      'DD-3 (72 yıl) değerlerini unutma; §4.9.1.4 göreli öteleme hesabında λ = Sae,DD3/Sae,DD2 için gereklidir.',
    ],
    pitfallsEn: [
      'Class ZF soils cannot use Tables 2.1–2.2; site-specific response analysis (§16.5) is mandatory.',
      'Do not omit DD-3 (72 yr); it is required for λ = Sae,DD3/Sae,DD2 in drift checks (§4.9.1.4).',
    ],
  },
  2: {
    conceptTr:
      'Elastik spektrum binanın hiç akmadan göreceği maksimum ivmeyi verir; süneklik (R) ve dayanım fazlalığı (D) sayesinde tasarım kuvveti Ra(T) ile azaltılır.',
    conceptEn:
      'The elastic spectrum gives peak unyielding demand; ductility (R) and overstrength (D) reduce design forces via Ra(T).',
    workflowTr: [
      'Köşe periyotlarını TA = 0.2·SD1/SDS ve TB = SD1/SDS (TL = 6.0 s) olarak hesapla.',
      'Hakim periyot T > TB ise Ra = R/I, T ≤ TB ise Ra(T) değerini D’ye doğru doğrusal azalt.',
      'Azaltılmış tasarım ivmesini SaR(T) = Sae(T) / Ra(T) olarak elde et.',
    ],
    workflowEn: [
      'Compute corner periods TA = 0.2·SD1/SDS and TB = SD1/SDS (TL = 6.0 s).',
      'Evaluate Ra(T): constant R/I above TB, tapering linearly toward D below TB.',
      'Compute reduced design acceleration SaR(T) = Sae(T) / Ra(T).',
    ],
    pitfallsTr: [
      'Kısa periyotlu rijit binalarda (T < TB) Ra = R/I almak güvensiz tarafta kalır (Ek 4A).',
      'Yumuşak zeminlerde TB uzar; bu durum hem plato bölgesini genişletir hem düşey/yatay yerdeğiştirmeyi artırır.',
    ],
    pitfallsEn: [
      'Using flat R/I when T < TB is unconservative for stiff short-period buildings (Annex 4A).',
      'Soft soils elongate TB, widening the high-acceleration plateau and increasing displacement demands.',
    ],
  },
  3: {
    conceptTr:
      'Binanın kullanım amacı (BKS), deprem bölgesi (DTS) ve yüksekliği (BYS), hangi taşıyıcı sistemlerin (R, D) yasal olarak seçilebileceğini belirler.',
    conceptEn:
      'Building occupancy (BKS), seismic intensity (DTS), and height (BYS) legally govern which structural systems (R, D) are permitted.',
    workflowTr: [
      'Tablo 3.1’den BKS ve Önem Katsayısı I’yı, Tablo 3.2’den DTS’yi belirle.',
      'Bina yüksekliği HN ve DTS’ye göre Tablo 3.3’ten BYS (1–8) sınıfını oku.',
      'Tablo 4.1 ve §4.3.4 kısıtlarına göre seçilen taşıyıcı sistemin ve beton sınıfının (≥C25) uygunluğunu denetle.',
    ],
    workflowEn: [
      'Determine BKS & Importance Factor I (Table 3.1) and DTS (Table 3.2).',
      'Read Building Height Class BYS (1–8) from Table 3.3 using HN and DTS.',
      'Verify system legality (Table 4.1, §4.3.4) and minimum concrete grade ≥ C25 (§7.2.5.1).',
    ],
    pitfallsTr: [
      'A31 (sınırlı sünek çerçeve) ve dolgu asmolen döşemeler DTS 1–2’de kesinlikle yasaktır (§4.3.4.3).',
      'DTS 1a ve 2a’da BYS = 2,3 ise İleri Performans Hedefi (DD-3 SH + DD-1 KH) ve ŞGDT doğrulaması gerekir.',
    ],
    pitfallsEn: [
      'Limited-ductility frames (A31) are strictly prohibited in DTS 1–2 (§4.3.4.3).',
      'In DTS 1a/2a with BYS = 2 or 3, Advanced Performance (ŞGDT) verification is mandatory.',
    ],
  },
  4: {
    conceptTr:
      'Deprem kuvveti kütle ile orantılıdır (F=m·a). Kesitlerin deprem anında çatlayacağı kabul edilerek Tablo 4.2 etkin rijitlik çarpanları uygulanır.',
    conceptEn:
      'Seismic inertia is proportional to mass, while cracked section multipliers (Table 4.2) model realistic flexural stiffness before yielding.',
    workflowTr: [
      'Sabit yükler G, hareketli yükün n oranı (Tablo 4.3) ve çatıda kar yükünün %30’u ile wi kütlesini topla.',
      'Deprem içeren yük birleşimlerinde kolon (0.70), kiriş (0.35), perde (0.50) etkin rijitliklerini uygula.',
      'Düşey yüklerde (1.4G+1.6Q) çatlamamış rijitlik kullanıldığını unutma (§4.5.8.3).',
    ],
    workflowEn: [
      'Assemble story seismic weights wi = Gi + n·Qi (+0.30S at roof per §4.5.9.2).',
      'Apply cracked stiffness multipliers (0.70 col, 0.35 beam, 0.50 wall) in seismic combinations.',
      'Keep uncracked stiffness for pure gravity design (§4.5.8.3).',
    ],
    pitfallsTr: [
      'Çatlamış rijitlik uygulanmazsa periyot yapay olarak kısa çıkar ve göreli ötelemeler eksik hesaplanır.',
      '±%30 ortogonal birleştirme (Denk. 4.9) ve Ed(Z) ≈ (2/3)·SDS·G düşey depremi (Denk. 4.10) unutulmamalıdır.',
    ],
    pitfallsEn: [
      'Omitting cracked stiffness underestimates period and story drifts.',
      'Always include 100%+30% orthogonal directional combination (Eq. 4.9) and vertical seismic effect (Eq. 4.10).',
    ],
  },
  5: {
    conceptTr:
      'Hakim titreşim periyodu Tp binanın rijitlik/kütle dengesinin imzasıdır. Aşırı esnek modellerin kuvveti düşürmesini önlemek için 1.4·TpA sınırı konur.',
    conceptEn:
      'Fundamental period Tp reflects stiffness-to-mass balance; §4.7.3.2 caps Tp at 1.4·TpA to guard against overly flexible models.',
    workflowTr: [
      'Fiktif üçgen yükler (∑Ffi = 100) altında yerdeğiştirmeleri çözüp Rayleigh periyodunu (Denk. 4.26) bul.',
      'Ampirik periyot TpA = Ct·HN^(3/4) ve 1.4·TpA üst sınırını kontrol et.',
      'Tablo 4.4’e göre Eşdeğer Deprem Yükü yönteminin geçerli olup olmadığını (BYS, ηbi, B2) doğrula.',
    ],
    workflowEn: [
      'Solve fictitious triangular load displacements to compute Rayleigh period Tp (Eq. 4.26).',
      'Compare Tp against the 1.4·TpA upper cap (Eq. 4.27, §4.7.3.2).',
      'Verify Tablo 4.4 eligibility for Equivalent Seismic Load vs Modal Analysis.',
    ],
    pitfallsTr: [
      'Periyot X ve Y doğrultularında farklı olabilir; her iki doğrultu ayrı çözülmelidir.',
      'A1 > 2.0 veya B2 yumuşak kat varsa yüksek yapılarda Eşdeğer Deprem Yükü kullanılamaz.',
    ],
    pitfallsEn: [
      'Tp differs between X and Y; evaluate both orthogonal directions independently.',
      'Severe torsion (ηbi > 2.0) or soft story (B2) restricts Equivalent Seismic Load per Tablo 4.4.',
    ],
  },
  6: {
    conceptTr:
      'Taban kesme kuvveti VtE, spektral talepten veya %4 alt sınırından hangisi büyükse o olarak belirlenir ve katlara yükseklikle orantılı dağıtılır.',
    conceptEn:
      'Total base shear VtE is governed by SaR(Tp) or the 0.04 minimum floor, then distributed vertically with top whip force ΔFNE.',
    workflowTr: [
      'VtE = max(mt·SaR(Tp)·g, 0.04·mt·I·SDS·g) ile taban kesme kuvvetini hesapla.',
      'Tepeye ΔFNE = 0.0075·N·VtE ek kuvvetini, kalanını mi·Hi oranında katlara dağıt.',
      'Perde-çerçeve sistemlerde ∑M_DEV / M0 devrilme oranı koşullarını (§4.3.4.5–6) denetle.',
    ],
    workflowEn: [
      'Compute VtE = max(mt·SaR(Tp)·g, 0.04·mt·I·SDS·g) per Eq. (4.19).',
      'Apply top whip force ΔFNE = 0.0075·N·VtE and distribute the remainder proportional to mi·Hi.',
      'Check wall overturning moment share ∑M_DEV / M0 against §4.3.4.5 (40%–75%) or §4.3.4.6 (≥75%).',
    ],
    pitfallsTr: [
      'Tek bir perdenin M0’ın 1/3’ünden fazlasını alması veya kenar aksların 1/6’dan az alması R’yi (4/5)R’ye düşürür (§4.3.2.4).',
      'A22/A33 sistemlerde perde oranı %75’in altına düşerse R/D değerleri sınırlı çerçeve seviyesine iner.',
    ],
    pitfallsEn: [
      'If one wall takes > 1/3 of M0 or edge axes take < 1/6, R is penalized to (4/5)R (§4.3.2.4).',
      'In A22/A33 systems, ∑M_DEV/M0 < 75% forces R and D down to limited-frame values.',
    ],
  },
  7: {
    conceptTr:
      'Planda ve düşeyde düzensizlikler (A1–B3) deprem enerjisinin tek bir köşede veya tek bir katta birikip ani göçmeye yol açmasını tetikler.',
    conceptEn:
      'Plan and vertical irregularities (A1–B3) concentrate seismic energy into a single corner or story, risking brittle collapse.',
    workflowTr: [
      'A1 Burulma (ηbi > 1.2) durumunda ek dışmerkezliği Dbi = (ηbi/1.2)² ile büyüt.',
      'B1 Zayıf Kat (ηci < 0.80) durumunda R’yi 1.25·ηci,min ile çarp; ηci < 0.60 ise kesitleri büyüt.',
      'B2 Yumuşak Kat (ηki > 2.0) ve yasaklı B3 düşey süreksizliklerini (konsola oturan kolon/perde) kontrol et.',
    ],
    workflowEn: [
      'If A1 Torsion (ηbi > 1.2), amplify accidental eccentricity by Dbi = (ηbi/1.2)².',
      'If B1 Weak Story (0.60 ≤ ηci < 0.80), penalize R by 1.25·ηci; < 0.60 is prohibited.',
      'Screen B2 Soft Story (ηki > 2.0) and strictly prohibited B3 vertical discontinuities (§3.6.2.4).',
    ],
    pitfallsTr: [
      'Zemin katta dükkan için duvarların kaldırılması hem B1 Zayıf Kat hem B2 Yumuşak Kat üretir — Türkiye’deki en yaygın yıkım nedenidir.',
      'Üst kattaki perdenin altta kolona veya kiriş açıklığına oturtulmasına hiçbir zaman izin verilmez (§3.6.2.4).',
    ],
    pitfallsEn: [
      'Open commercial ground floors with infill above simultaneously trigger B1 Weak Story and B2 Soft Story.',
      'Resting an upper shear wall on columns or mid-span beams is strictly prohibited (§3.6.2.4).',
    ],
  },
  8: {
    conceptTr:
      'Dayanım sağlansa bile aşırı yanal ötelenme dolgu duvarları yıkar, P-Delta devrilme etkisini büyütür ve komşu binaları çarpıştırır.',
    conceptEn:
      'Even strong buildings fail if excessive lateral drift shatters infill walls, amplifies P-Delta, or pounds adjacent buildings.',
    workflowTr: [
      '§4.9.1.1 uyarınca 1.4·TpA sınırı ve 0.04 alt sınırı OLMADAN azaltılmış ötelemeleri hesapla.',
      'δi = (R/I)·Δi ve λ = Sae,DD3/Sae,DD2 ile λ·δmax/hi ≤ 0.008κ (veya esnek derzli 0.016κ) kontrolünü yap.',
      'P-Delta gösterge değeri θII,max ve minimum deprem derzi boşluğunu (§4.9.3) belirle.',
    ],
    workflowEn: [
      'Compute reduced drifts WITHOUT the 1.4·TpA cap and WITHOUT the 0.04 base shear floor (§4.9.1.1).',
      'Verify effective drift λ·δmax/hi ≤ 0.008κ (rigid infill) or 0.016κ (flexible-joint infill).',
      'Check P-Delta stability θII,max (§4.9.2) and required seismic joint gap (§4.9.3).',
    ],
    pitfallsTr: [
      'Öteleme hesabında 1.4·TpA sınırını uygulamak ötelemeyi suni olarak küçültür — §4.9.1.1 bunu açıkça yasaklar.',
      'Yumuşak zeminlerde (ZD, ZE) λ oranı ve uzun periyot nedeniyle öteleme sınırı genellikle perde boyutunu belirler.',
    ],
    pitfallsEn: [
      'Applying the 1.4·TpA cap to drift checks violates §4.9.1.1 and unconservatively shrinks displacements.',
      'On soft soils (ZD, ZE), interstory drift almost always governs shear wall sizing.',
    ],
  },
  9: {
    conceptTr:
      'Kapasite tasarımı (Bölüm 7), kesme kırılması gibi gevrek göçmeleri engelleyip enerjinin sünek eğilme mafsallarında güvenli şekilde tüketilmesini sağlar.',
    conceptEn:
      'Capacity design (Chapter 7) prevents brittle shear/joint failures and forces plastic hinges into ductile flexural zones.',
    workflowTr: [
      'Kolonda (§7.3) eksenel oran (≤0.40), Ash sarılma donatısı (Denk. 7.1) ve Güçlü Kolon (≥1.2·∑Mkiriş, Denk. 7.3) sağla.',
      'Kirişte (§7.4) alt/üst donatı oranını ve Mpi+Mpj kapasite kesme kuvvetini (Denk. 7.9) kontrol et.',
      'Birleşim bölgesi (§7.5) ve Perde kritik yüksekliği Hcr / uç bölgesi / büyütülmüş kesme (Denk. 7.16) kontrollerini tamamla.',
    ],
    workflowEn: [
      'Verify column axial ratio (≤0.40), confinement Ash (Eq. 7.1), and Strong-Column/Weak-Beam (≥1.20, Eq. 7.3).',
      'Check beam min/max rebar ratios and capacity shear Ve from Mpi+Mpj (Eq. 7.9).',
      'Verify joint shear (1.7 vs 1.0 √fck) and shear wall critical height Hcr, end zones, and amplified shear.',
    ],
    pitfallsTr: [
      'Kiriş sarılma bölgesinde V_e,deprem > 0.5·V_e,toplam ise betonun kesme katkısı Vc = 0 alınmalıdır (§7.4.5.3).',
      'Kuşatılmamış birleşimlerde kesme sınırı 1.7’den 1.0·bj·h·√fck değerine düşer (§7.5.2.2).',
    ],
    pitfallsEn: [
      'In beam confinement zones, if seismic shear exceeds 50% of total shear, Vc must be taken as zero (§7.4.5.3).',
      'Unconfined exterior/corner joints drop the shear limit from 1.7 to 1.0·bj·h·√fck (§7.5.2.2).',
    ],
  },
  10: {
    conceptTr:
      'Üstyapıdan gelen tüm düşey yükler, taban kesme kuvveti ve devrilme momentleri zemine güvenle aktarılmalıdır; zemin yenilmesi üstyapı tasarımını boşa çıkarır.',
    conceptEn:
      'All axial loads, base shear, and overturning moments must transfer safely into the soil without bearing, sliding, punching, or liquefaction failure.',
    workflowTr: [
      'Radye temel altında eksantrisite e = Mf/Nf ile taban gerilmelerini (qmax, qmin) bul ve qt = qk / 1.4 ile kıyasla.',
      'Yatayda kayma güvenliğini V_th ≤ R_th + 0.3·R_pt (tanδ = 0.6, γRh = 1.1) ile doğrula.',
      'Kritik kolon altında TS 500 zımbalama kontrolü ve YASS < 10 m / N1,60 < 30 ise §16.6 sıvılaşma taraması yap.',
    ],
    workflowEn: [
      'Compute mat base pressures qmax, qmin via eccentricity e = Mf/Nf and check qmax ≤ qk / 1.4.',
      'Verify horizontal sliding safety V_th ≤ R_th + 0.3·R_pt (tanδ = 0.6, γRh = 1.1).',
      'Check column punching shear (TS 500) and liquefaction safety (§16.6) if groundwater is shallow.',
    ],
    pitfallsTr: [
      'Temel kalınlığı zımbalamaya yetmiyorsa kolon etrafında zımbalama donatısı veya başlık/radye kalınlaşması gerekir.',
      'Sıvılaşabilir zeminlerde (N1,60 < 30, YASS yüksek) zemin iyileştirmesi veya kazıklı temel şarttır.',
    ],
    pitfallsEn: [
      'Insufficient mat thickness triggers brittle punching failure around heavily loaded columns.',
      'High groundwater + loose sand (N1,60 < 30) requires ground improvement or pile foundations.',
    ],
  },
  11: {
    conceptTr:
      'Kağıt üzerindeki en kusursuz TBDY 2018 hesabı bile şantiyede yanlış etriye kancası, kısa kenetlenme veya kalıp kusuru yüzünden sahada işlevsiz kalabilir.',
    conceptEn:
      'Even a flawless analytical design fails on site if 135° seismic hooks, lap splice zones, or anchorage lengths are misbuilt.',
    workflowTr: [
      'Kalıp aks, kot, şakul ve takviye (teleskopik dikme/kuşak) kontrollerini döküm öncesi tamamla.',
      '§7.2.8 özel deprem etriyelerinde 135° kanca, 5φ iç büküm ve max(6φ, 80 mm) uç boyunu doğrula.',
      'Paspayı takozları, elektrik/mekanik rezervasyonlar ve kolon-kiriş birleşim etriyelerini onaylayıp döküm izni ver.',
    ],
    workflowEn: [
      'Verify formwork alignment, plumbness, elevation, and shoring/bracing before rebar sign-off.',
      'Inspect §7.2.8 seismic hoops (135° hooks, 5φ bend, ≥ max(6φ, 80 mm) tail) and joint stirrups.',
      'Verify concrete spacers (paspayı), MEP sleeves, and clean formwork before pour release.',
    ],
    pitfallsTr: [
      'Etriye kancalarının 90° bırakılması depremde paspayı dökülünce etriyenin açılıp kolonun patlamasına yol açar.',
      'Kolon boyuna donatılarına etriye veya tesisat/kapı kasası kaynaklamak çeliği gevrekleştirir ve yasaktır (§7.2.7.3–4).',
    ],
    pitfallsEn: [
      '90° hooks open up as soon as concrete cover spalls, causing explosive column core failure.',
      'Tack-welding stirrups or MEP/door frames to main rebar embrittles steel and is forbidden (§7.2.7.3–4).',
    ],
  },
  12: {
    conceptTr:
      'Betonun projedeki fck dayanımına ve geçirimsizliğe ulaşması; doğru vibrasyon, hava şartlarına uygun kür ve erken kalıp sökümünden kaçınmaya bağlıdır.',
    conceptEn:
      'Achieving design strength fck and durability depends on proper vibration, weather-aware curing, and respecting stripping times.',
    workflowTr: [
      'Döküm öncesi hava sıcaklığı, rüzgar ve nemle Menzel buharlaşma hızını (>1.0 kg/m²/saat ise plastik rötre riski) kontrol et.',
      'Vibratörü düşey daldırıp alt tabakaya 10 cm gir; 5–15 sn çalıştırıp yavaşça çek (donatı/kalıba değdirme).',
      'TS EN 13670 kür ve kalıp alma sürelerine uy; EBİS / TS EN 206 28 günlük numune kabul kriterlerini (fcm ≥ fck+4, fci ≥ fck−4) denetle.',
    ],
    workflowEn: [
      'Check Menzel evaporation rate before pouring (>1.0 kg/m²/h signals severe plastic shrinkage cracking).',
      'Insert poker vibrator vertically 10 cm into the previous lift for 5–15 s; never drag concrete or touch rebar.',
      'Follow TS EN 13670 curing/stripping days and verify TS EN 206 28-day acceptance criteria.',
    ],
    pitfallsTr: [
      'Santral veya pompa başında işlenebilirlik için betona kontrolsüz su eklemek (w/c artışı) dayanımı %25–40 düşürür.',
      'Kiriş ve konsol dikmelerini erken sökmek kalıcı sehim ve çekme çatlakları oluşturur.',
    ],
    pitfallsEn: [
      'Adding unmeasured water at the pump to ease placement increases w/c and slashes strength by 25–40%.',
      'Early stripping of beam/cantilever props causes permanent deflection and tensile cracking.',
    ],
  },
  13: {
    conceptTr:
      'Betonarme yapı 50 yıllık tasarım ömrü boyunca karbonatlaşma, klorür atağı ve donatı korozyonuna karşı paspayı ve düzenli bakım ile korunur.',
    conceptEn:
      'Over a 50-year service life, cover thickness, concrete quality, and periodic maintenance protect rebar from carbonation and chloride corrosion.',
    workflowTr: [
      'Çevre etki sınıfına (XC1–XS3) uygun minimum paspayı ve beton sınıfını doğrula.',
      'Karbonatlaşma derinliği xc(t) = kc·√t eğrisi ile korozyon başlangıç yaşını (hedef ≥ 50 yıl) izle.',
      '1, 5, 10 yıllık ve deprem sonrası periyodik bakım takvimi ile yalıtım, derz ve çatlakları takip et.',
    ],
    workflowEn: [
      'Match concrete cover and grade to the environmental exposure class (XC1–XS3).',
      'Track carbonation front xc(t) = kc·√t to ensure corrosion initiation exceeds 50 years.',
      'Execute 1/5/10-year and post-earthquake inspection schedules for waterproofing, joints, and cracks.',
    ],
    pitfallsTr: [
      'Tuzla veya İzmir gibi kıyı ilçelerinde (XS1) 25 mm paspayı donatıyı ~15–20 yılda korozyona sokar.',
      'Taşıyıcı kolondan tesisat geçirmek için kırım yapmak veya dükkan birleştirmek için kolon/duvar kesmek ölümcüldür.',
    ],
    pitfallsEn: [
      'Using 25 mm cover in coastal districts (XS1) leads to chloride corrosion within 15–20 years.',
      'Chasing columns for pipes or cutting structural walls/columns during renovations is fatal.',
    ],
  },
  14: {
    conceptTr:
      'Mevcut bina değerlendirmesi ve deprem sonrası hasar tespiti; sahadan doğru karot/donatı verisi toplamayı, hasar mekanizmasını okumayı ve doğru güçlendirmeyi seçmeyi gerektirir.',
    conceptEn:
      'Existing building assessment and post-earthquake inspection require disciplined core/rebar sampling, crack-pattern diagnosis, and targeted retrofitting.',
    workflowTr: [
      'Bölüm 15.2’ye göre Bilgi Düzeyini (Sınırlı 0.75 / Kapsamlı 1.00) seç, karot al ve %75 sapan numune kuralıyla fcm hesapla.',
      'Deprem sonrası çatlak geometrisine (45° kesme, eğilme, birleşim, kısa kolon) göre eleman hasar bölgesini belirle.',
      '§15.8 oranlarıyla bina performans düzeyini (SH, KH, GÖ, Göçme) saptayıp uygun güçlendirme tekniğini (Mantolama, CFRP, Perde) seç.',
    ],
    workflowEn: [
      'Select Knowledge Level (§15.2), extract cores, and apply the 75% outlier rule + max(mean−σ, 0.85·mean).',
      'Diagnose post-earthquake crack patterns (45° shear, flexural, joint, short column) into damage regions.',
      'Classify building performance (SH, KH, GÖ, Collapse per §15.8) and select retrofitting (Jacketing, CFRP, Shear Walls).',
    ],
    pitfallsTr: [
      'BKS = 1 ve BKS = 2 (hastane, okul, AVM) binalarda Sınırlı Bilgi Düzeyi kesinlikle yasaktır (§15.2.2.1).',
      'Herhangi bir elemanda gevrek kesme hasarı varsa o eleman doğrudan Göçme Bölgesi’nde sayılır (§15.8.5).',
    ],
    pitfallsEn: [
      'Limited Knowledge Level (0.75) is prohibited for BKS = 1 and BKS = 2 buildings (§15.2.2.1).',
      'Any brittle shear-damaged member is automatically classified in the Collapse Region (§15.8.5).',
    ],
  },
  15: {
    conceptTr:
      'Çelik yapılar hafiflikleri ve yüksek süneklikleriyle öne çıkar; ancak yerel başlık/gövde burkulmasını (Tablo 9.3) ve yanal burulmayı (§9.2.8) önlemek esastır.',
    conceptEn:
      'Steel structures offer low seismic mass and high ductility, provided local flange/web buckling (Table 9.3) and lateral-torsional buckling (§9.2.8) are prevented.',
    workflowTr: [
      'Tablo 4.1(C)’den çelik sistemi (C11–C31) seç; κ = 0.5 öteleme ve Ch = 1.0 P-Delta farkını dikkate al.',
      'Tablo 9.3’e göre kiriş/kolon başlık ve gövde narinliklerinin λhd / λmd sınırlarını sağladığını doğrula.',
      'Kapasitesi korunmuş bölgelerde (§9.2.9) kaynak/delik açma; kiriş yanal desteğini Lb (§9.2.8) ve Güçlü Kolon (§9.3.2) oranını kontrol et.',
    ],
    workflowEn: [
      'Select steel system (C11–C31) from Table 4.1; note κ = 0.5 drift and Ch = 1.0 P-Delta factors.',
      'Verify flange and web compactness against Table 9.3 λhd / λmd limits.',
      'Keep protected zones (§9.2.9) clear of welds/holes; check Lb bracing (§9.2.8) and SCWB > 1.0 (§9.3.2).',
    ],
    pitfallsTr: [
      'Aynı birleşimde bulon ve kaynağın kuvvet paylaşması kesinlikle yasaktır (§9.2.3.4).',
      'Kapasitesi korunmuş bölgede (plastik mafsal) montaj deliği açmak veya kayma çivisi kaynatmak sünekliği yok eder.',
    ],
    pitfallsEn: [
      'Sharing load between bolts and welds in the same connection is forbidden (§9.2.3.4).',
      'Drilling erection holes or welding shear studs inside protected plastic hinge zones destroys ductility.',
    ],
  },
  16: {
    conceptTr:
      'Ahşap yapılarda enerji tüketimi ahşap kerestede değil, çivi/vida/bulon birleşimlerinin sünek ezilmesinde gerçekleşir; duvar panelleri ve çelik hold-down ankrajları sistemi taşır.',
    conceptEn:
      'In timber buildings, ductility comes from yielding of small-diameter nails/screws in OSB/plywood sheathing, while steel hold-down anchors resist overturning uplift.',
    workflowTr: [
      'Tablo 4.1(F)’den F1 (R=4, BYS≥7) veya F2 (R=3, BYS=8) seç; alçı panelin yatay yük taşıyamayacağını (§12.4.2.5) unutma.',
      'Panel en-boy oranı (h/li ≤ 4), dikme aralığı (bo ≤ 625 mm), kaplama narinliği (bo/t ≤ 100) ve çivi sınırlarını (d ≤ 3.1 mm) doğrula.',
      'Denk. (12.1–12.3) ile panel kesme kapasitesini (γM = 1.20) ve D·T hold-down çekme ankrajlarını (§12.3.3d) boyutlandır.',
    ],
    workflowEn: [
      'Choose F1 (R=4) or F2 (R=3) from Table 4.1; never count gypsum board as shear sheathing (§12.4.2.5).',
      'Check panel aspect ratio (h/li ≤ 4), stud spacing (bo ≤ 625 mm), bo/t ≤ 100, and nail diameter d ≤ 3.1 mm.',
      'Verify panel shear capacity (Eq. 12.1–12.3) and size steel hold-down anchors for D·T uplift (§12.3.3d).',
    ],
    pitfallsTr: [
      'Çivi veya vidaların eksenel çekip-çıkarma dayanımı deprem devrilme çekmesi için kullanılamaz (§12.4.5.3a).',
      'Ahşap rutubetinin %18’i aşması çürüme ve birleşim gevşemesine yol açar; temel bağlantısında su yalıtımı şarttır.',
    ],
    pitfallsEn: [
      'Nail/screw withdrawal cannot resist seismic overturning uplift (§12.4.5.3a); steel hold-downs are mandatory.',
      'Moisture content above 18% causes decay and fastener loosening; detail damp-proof courses at sill plates.',
    ],
  },
};
