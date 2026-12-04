export interface FieldPhoto {
  id: string;
  src: string;
  clause: string;
  titleTr: string;
  titleEn: string;
  captionTr: string;
  captionEn: string;
  observeTr: string[];
  observeEn: string[];
  credit: string;
}

export const FIELD_PHOTOS_BY_STEP: Record<number, FieldPhoto[]> = {
  1: [
    {
      id: 'step1-seismograph',
      src: './photos/step01-seismograph.jpg',
      clause: 'TBDY §2.2 · AFAD TDTH',
      titleTr: 'Kuvvetli Yer Hareketi İvmeölçer İstasyonu (Kinemetrics)',
      titleEn: 'Strong-Motion Accelerograph Station (Kinemetrics)',
      captionTr:
        'AFAD Türkiye Deprem Tehlike Haritası’ndaki SS ve S1 değerleri, sahada kurulu bu tip kuvvetli yer hareketi ivmeölçerlerinden elde edilen kayıtların olasılıksal sismik tehlike analiziyle birleştirilmesiyle üretilir.',
      captionEn:
        'The SS and S1 spectral parameters in the AFAD seismic hazard map are derived from probabilistic seismic hazard analyses calibrated against recordings from strong-motion stations like this.',
      observeTr: [
        'Üç bileşenli (K-G, D-B ve Düşey) ivme kaydı yatay ve düşey spektrumların temelini oluşturur.',
        'İstasyonun oturduğu yerel zemin sınıfı (ZA–ZE) kayıt üzerindeki zemin büyütmesini doğrudan etkiler.',
      ],
      observeEn: [
        'Triaxial (N-S, E-W, vertical) ground acceleration records underpin horizontal and vertical spectra.',
        'Local soil class (ZA–ZE) beneath the station governs site amplification factors FS and F1.',
      ],
      credit: 'Wikimedia Commons · CC BY-SA 3.0',
    },
  ],
  2: [
    {
      id: 'step2-shaketable',
      src: './photos/step02-shaketable.jpg',
      clause: 'TBDY §2.3 · Ek 4A',
      titleTr: 'Sarsma Tablasında Yapısal Tepki ve Spektrum Deneyi',
      titleEn: 'Shake-Table Structural Response & Spectrum Testing',
      captionTr:
        'Tasarım ivme spektrumu Sae(T), farklı doğal periyotlara sahip yapıların aynı deprem yer hareketi altında maruz kalacağı tepe ivme zarfını temsil eder. Sarsma tablası deneyleri bu dinamik büyütmeyi fiziksel olarak doğrular.',
      captionEn:
        'The elastic design spectrum Sae(T) envelopes peak accelerations experienced by structures of varying natural periods under the same ground motion, physically verified on shake tables.',
      observeTr: [
        'Kısa ve uzun periyotlu modeller aynı taban ivmesinde farklı kat ötelemeleri gösterir.',
        'Süneklik ve dayanım fazlalığı (R ve D katsayıları) elastik spektrumu tasarım düzeyine indirger.',
      ],
      observeEn: [
        'Stiff (short-period) and flexible (long-period) models develop markedly different drifts under identical base motion.',
        'Ductility and overstrength (R and D factors) reduce elastic demands to design forces.',
      ],
      credit: 'Shustov · Wikimedia Commons · CC BY-SA 3.0',
    },
  ],
  3: [
    {
      id: 'step3-rc-apartment',
      src: './photos/step03-rc-apartment.jpg',
      clause: 'TBDY Tablo 3.1–3.4 · Tablo 4.1',
      titleTr: 'Çok Katlı Betonarme Konut İnşaatı (BKS / DTS / BYS)',
      titleEn: 'Multi-Story Reinforced Concrete Building (BKS / DTS / BYS)',
      captionTr:
        'Bina Kullanım Sınıfı (BKS), Deprem Tasarım Sınıfı (DTS) ve bina toplam yüksekliğine bağlı Bina Yükseklik Sınıfı (BYS), bu yapı için izin verilen taşıyıcı sistem tipini ve süneklik düzeyini (Yüksek / Sınırlı) belirler.',
      captionEn:
        'Building Importance Class (BKS), Seismic Design Class (DTS), and Building Height Class (BYS) together dictate which structural systems and ductility levels are permitted.',
      observeTr: [
        'Kat sayısı ve toplam yükseklik (HN) arttıkça BYS sınıfı düşer ve süneklik/perde zorunluluğu artar.',
        'Konut yapılarında BKS=3 (I=1.0), hastane ve okul gibi kritik yapılarda BKS=1 (I=1.5) alınır.',
      ],
      observeEn: [
        'As total height HN increases, BYS becomes stricter and high-ductility shear-wall systems become mandatory.',
        'Residential buildings use BKS=3 (I=1.0), while hospitals and schools require BKS=1 (I=1.5).',
      ],
      credit: 'Biswarup Ganguly · Wikimedia Commons · CC BY-SA 3.0',
    },
  ],
  4: [
    {
      id: 'step4-beam-frame',
      src: './photos/step04-beam-frame.jpg',
      clause: 'TBDY Tablo 4.2 · Tablo 4.3',
      titleTr: 'Betonarme Kiriş–Kolon Çerçevesi ve Etkin Kesit Rijitliği',
      titleEn: 'RC Beam–Column Frame & Cracked-Section Stiffness',
      captionTr:
        'Deprem hesabında kirişler ve kolonlar çatlamamış brüt kesitle değil, Tablo 4.2’deki etkin rijitlik çarpanlarıyla (kirişlerde 0.35 EI, kolonlarda 0.70 EI) modellenir; döşeme ve kiriş öz ağırlıkları kat kütlesini oluşturur.',
      captionEn:
        'In seismic analysis, beams and columns are modeled with cracked-section stiffness multipliers from Table 4.2 (0.35 EI for beams, 0.70 EI for columns), while slab and beam self-weight form seismic mass.',
      observeTr: [
        'Derin kiriş kesitleri yüksek eğilme rijitliği sağlarken çatlama sonrası rijitlik %35’e düşer.',
        'Hareketli yük katılım katsayısı (n=0.30 konut) ile deprem anındaki etkin kat ağırlığı Wi hesaplanır.',
      ],
      observeEn: [
        'Deep beams provide substantial stiffness, yet cracking under seismic action reduces effective EI to 35%.',
        'Live load participation factor (n=0.30 for residential) defines seismic floor weight Wi.',
      ],
      credit: 'Mario Kleff · Wikimedia Commons · CC BY-SA 4.0',
    },
  ],
  5: [
    {
      id: 'step5-izmir-isolator',
      src: './photos/step05-izmir-isolator.jpg',
      clause: 'TBDY §4.7 · Denk. 4.26',
      titleTr: 'İzmir Egekent İZBAN İstasyonu — Sismik Mesnet & Periyot Kontrolü',
      titleEn: 'Izmir Egekent IZBAN Station — Seismic Bearing & Period Control',
      captionTr:
        'Bir yapının doğal hakim periyodu Tp, kütlesi ve yatay rijitliğinin bir fonksiyonudur. Sismik izolatör veya rijit perde yerleşimiyle yapının doğal periyodu spektrumun yüksek ivme platosundan uzaklaştırılabilir.',
      captionEn:
        'A structure’s fundamental period Tp is governed by its mass and lateral stiffness. Seismic isolation bearings or shear walls shift Tp relative to the high-acceleration plateau of the spectrum.',
      observeTr: [
        'Mesnet plakası ve ankraj bulonları, üst yapıdan gelen kesme ve devrilme kuvvetlerini aktarır.',
        'Periyot uzadıkça spektral ivme düşer, ancak yatay yer değiştirme talebi artar.',
      ],
      observeEn: [
        'Bearing plates and anchor bolts transfer superstructure shear and overturning forces cleanly.',
        'Lengthening the period lowers spectral acceleration while increasing lateral displacement demand.',
      ],
      credit: 'Ayratayrat · Wikimedia Commons · CC BY-SA 4.0',
    },
  ],
  6: [
    {
      id: 'step6-shearwall-rebar',
      src: './photos/step06-shearwall-rebar.jpg',
      clause: 'TBDY §4.3.4.5 · §4.7',
      titleTr: 'Betonarme Perde Duvar Donatı Kafesi ve Yatay Yük Aktarımı',
      titleEn: 'RC Shear Wall Reinforcement Cage & Lateral Load Path',
      captionTr:
        'Eşdeğer deprem yükü VtE katlara üçgen dağılımla aktarılır. Perdeli-çerçeveli sistemlerde taban devrilme momentinin büyük kısmını bu tip çift sıra donatılı betonarme perdeler karşılar.',
      captionEn:
        'Equivalent base shear VtE is distributed along height. In dual frame–wall systems, heavily reinforced concrete shear walls like this carry the majority of overturning moment.',
      observeTr: [
        'Çift sıra yatay ve düşey gövde donatıları düzlem içi kesme kuvvetini karşılar.',
        'Perde uç bölgelerinde yoğunlaştırılmış başlık donatısı eğilme sünekliğini sağlar.',
      ],
      observeEn: [
        'Double-curtain horizontal and vertical web bars resist in-plane seismic shear.',
        'Confined boundary elements at wall ends provide flexural ductility against overturning.',
      ],
      credit: 'MTA Capital Construction · Wikimedia Commons · CC BY 2.0',
    },
  ],
  7: [
    {
      id: 'step7-duzce-1999',
      src: './photos/step07-duzce-1999.jpg',
      clause: 'TBDY Tablo 3.6 · A1–B3',
      titleTr: '1999 Düzce Depremi — Yumuşak Kat (B2) ve Burulma Hasarı',
      titleEn: '1999 Düzce Earthquake — Soft Story (B2) & Torsional Collapse',
      captionTr:
        'Zemin katta dolgu duvarların kaldırılmasıyla oluşan rijitlik süreksizliği (B2 yumuşak kat) ve asimetrik yerleşim, 1999 Düzce depreminde komşu düzenli bina ayakta kalırken bu binanın zemin katının göçmesine yol açmıştır.',
      captionEn:
        'Removing infill walls at the ground story creates a severe soft-story irregularity (B2). In the 1999 Düzce earthquake, this building collapsed at ground level while the regular building next door survived.',
      observeTr: [
        'Zemin kat kolonlarının tamamı plastik mafsallaşarak kat mekanizması oluşturmuştur.',
        'Üst katlar rijit blok halinde devrilmiş; yanındaki düzenli çerçeveli yapı ayakta kalmıştır.',
      ],
      observeEn: [
        'All ground-story columns hinged simultaneously, forming a soft-story sway mechanism.',
        'Upper stories tilted as a rigid block while the adjacent regular frame remained standing.',
      ],
      credit: 'Roger Bilham · Wikimedia Commons · Public Domain',
    },
  ],
  8: [
    {
      id: 'step8-expansion-joint',
      src: './photos/step08-expansion-joint.jpg',
      clause: 'TBDY §4.9.1 · §4.9.3',
      titleTr: 'İki Bitişik Yapı Arasında Sismik Deprem Derzi Uygulaması',
      titleEn: 'Seismic Expansion Joint Between Adjacent Buildings',
      captionTr:
        'Göreli kat ötelemesi sınırları sağlansa bile, komşu iki bina depremde farklı fazlarda salınır. TBDY §4.9.3 uyarınca çekiçleme (pounding) hasarını önlemek için hesaplanan minimum derz boşluğu bırakılmalıdır.',
      captionEn:
        'Even when interstory drift limits pass, adjacent structures oscillate out of phase. TBDY §4.9.3 mandates a minimum seismic separation joint to prevent structural pounding.',
      observeTr: [
        'Derz boşluğu boyunca iki bloğun döşeme ve cephe kaplamaları birbirinden tamamen ayrılmıştır.',
        'Derz içi sert harç veya molozla doldurulmamalı; esnek dilatasyon profili kullanılmalıdır.',
      ],
      observeEn: [
        'Slabs and facade claddings of the two blocks are completely separated across the joint.',
        'Seismic joints must stay free of rigid mortar or debris and use flexible joint covers.',
      ],
      credit: 'Hirho · Wikimedia Commons · CC BY-SA 4.0',
    },
  ],
  9: [
    {
      id: 'step9-column-rebar',
      src: './photos/step09-column-rebar.jpg',
      clause: 'TBDY §7.3 · §7.4 · §7.5',
      titleTr: 'Kolon Filiz Donatıları ve Sarılma Bölgesi Etriye Yerleşimi',
      titleEn: 'Column Starter Bars & Confinement Zone Stirrups',
      captionTr:
        'TBDY Bölüm 7’ye göre kolon alt ve üst uçlarındaki sarılma bölgelerinde etriye aralığı sıklaştırılır; boyuna donatılar bindirme boyu kurallarına uygun şekilde orta bölgede eklenir.',
      captionEn:
        'Per TBDY Chapter 7, transverse stirrups must be tightly spaced in column confinement zones, and longitudinal lap splices should be detailed outside the plastic hinge region.',
      observeTr: [
        'Boyuna donatıların (B420C nervürlü) kesit çevresine simetrik ve düşey şakülünde dizilişi.',
        'Etriyelerin kolon çekirdek betonunu sarması ve boyuna çubukların burkulmasını önlemesi.',
      ],
      observeEn: [
        'Symmetric, plumb layout of deformed longitudinal bars around the column perimeter.',
        'Transverse ties confining the concrete core and restraining longitudinal bar buckling.',
      ],
      credit: 'National Park Service · Wikimedia Commons · Public Domain',
    },
  ],
  10: [
    {
      id: 'step10-foundation-rebar',
      src: './photos/step10-foundation-rebar.jpg',
      clause: 'TBDY §16.6 · §16.8',
      titleTr: 'Yoğun Donatılı Radye / Temel Izgarası Şantiye Uygulaması',
      titleEn: 'Heavy Mat / Foundation Rebar Grid on Construction Site',
      captionTr:
        'Radye temel, üst yapıdan gelen eksenel yük ve deprem devrilme momentini zemine güvenli taşıma gücü (qt) altında yayar; kolon altlarındaki yüksek zımbalama gerilmeleri alt-üst çift ızgara donatı ve sehpalarla karşılanır.',
      captionEn:
        'Mat foundations distribute axial gravity loads and seismic overturning moments within allowable soil bearing capacity qt, resisting column punching shear with dense top and bottom rebar mats.',
      observeTr: [
        'Alt ve üst çift yönlü donatı ızgarası ile aradaki yükseklik sehpaları (çiroz/sehpa demiri).',
        'Temel kenarlarında kalıp mesafesi ve en az 50 mm net beton örtüsü (grobeton üzeri paspayı).',
      ],
      observeEn: [
        'Dual orthogonal top and bottom rebar mats separated by steel support chairs.',
        'Minimum 50 mm clear concrete cover above lean concrete blinding and along formwork edges.',
      ],
      credit: 'Rubin Observatory / NSF / AURA · Wikimedia Commons · CC BY 4.0',
    },
  ],
  11: [
    {
      id: 'step11-formwork-spacer',
      src: './photos/step11-formwork-spacer.jpg',
      clause: 'TBDY §7.2.8 · TS 500',
      titleTr: 'Kalıp Kenarında Beton Paspayı Takozu Uygulaması',
      titleEn: 'Concrete Cover Spacer Block Against Formwork',
      captionTr:
        'Şantiyede kalıp kapatılmadan önce beton veya sert plastik paspayı takozlarının yerleştirilmesi zorunludur. Taş veya kırık tuğla kullanmak su girişine ve donatı korozyonuna yol açar.',
      captionEn:
        'Proper concrete or engineered spacers must be installed prior to closing formwork. Using loose stones or brick fragments invites moisture ingress and rapid rebar corrosion.',
      observeTr: [
        'Paspayı takozu, dış etriye ile kalıp yüzeyi arasında tasarım net örtüsünü (25–50 mm) korur.',
        'Nervürlü donatı yüzeyinde gevşek pas, yağ veya kalıp ayırıcı kalıntısı bulunmamalıdır.',
      ],
      observeEn: [
        'The spacer maintains the exact design clear cover (25–50 mm) between outer stirrup and form.',
        'Ribbed bar surfaces must remain free of loose rust, grease, or form-release oil.',
      ],
      credit: 'CMMNA · Wikimedia Commons · CC BY-SA 3.0',
    },
    {
      id: 'step11b-slab-rebar',
      src: './photos/step11b-slab-rebar.jpg',
      clause: 'TBDY §7.4 · Şantiye Kalite Kontrol',
      titleTr: 'Döşeme ve Kiriş Donatı Montajı — Beton Öncesi Kontrol',
      titleEn: 'Slab & Beam Rebar Assembly — Pre-Pour Inspection',
      captionTr:
        'Beton döküm onayından önce kiriş-kolon birleşim bölgeleri, etriye sıklaştırması, 135° deprem kancaları ve döşeme pilye/ilave donatıları şantiye şefi ve yapı denetim tarafından kontrol edilir.',
      captionEn:
        'Before authorizing a concrete pour, engineers inspect beam–column joints, stirrup spacing, 135° seismic hooks, and slab negative reinforcement across the entire deck.',
      observeTr: [
        'Kiriş mesnetlerinde üst donatı sürekliliği ve kolon etriyelerinin düğüm noktası içinde devamı.',
        'Kalıp dikmelerinin şakülünde olması ve döküm öncesi kalıp içinin basınçlı hava/suyla temizlenmesi.',
      ],
      observeEn: [
        'Continuous top beam bars over supports and column stirrups continuing through joints.',
        'Plumb shoring props and clean formwork interiors free of tie-wire clippings or sawdust.',
      ],
      credit: 'MTA Capital Construction · Wikimedia Commons · CC BY 2.0',
    },
  ],
  12: [
    {
      id: 'step12-concrete-pour',
      src: './photos/step12-concrete-pour.jpg',
      clause: 'TS EN 206 · TS EN 13670',
      titleTr: 'Pompa ile Beton Dökümü ve Dalıcı Vibratörle Sıkıştırma',
      titleEn: 'Boom Pump Concrete Pour & Immersion Vibrator Consolidation',
      captionTr:
        'Taze beton pompası ile katmanlar halinde dökülen beton, dalıcı (iğne) vibratör dikey batırılıp yavaşça çekilerek sıkıştırılır. Vibratörle betonu yatayda yürütmek segregasyona yol açar.',
      captionEn:
        'Fresh concrete placed in lifts via boom pump is consolidated by inserting the immersion vibrator vertically and withdrawing slowly. Dragging concrete laterally with a vibrator causes segregation.',
      observeTr: [
        'Pompa hortumu donatıya yakın tutulur; serbest düşüş yüksekliği 1.5 m’yi geçmemelidir.',
        'Vibratör operatörü hava boşluklarını çıkarırken donatı kafesine doğrudan uzun süre temas ettirmemelidir.',
      ],
      observeEn: [
        'Pump hose is kept low; free-fall height must not exceed 1.5 m to prevent aggregate segregation.',
        'The vibrator expels entrapped air without prolonged direct contact against reinforcement bars.',
      ],
      credit: 'Syced · Wikimedia Commons · CC0',
    },
  ],
  13: [
    {
      id: 'step13-rebar-corrosion',
      src: './photos/step13-rebar-corrosion.jpg',
      clause: 'TS EN 206 · XC1–XS3 Durabilite',
      titleTr: 'Karbonatlaşma Kaynaklı Donatı Korozyonu ve Kabuk Atması',
      titleEn: 'Carbonation-Induced Rebar Corrosion & Cover Spalling',
      captionTr:
        'Yetersiz paspayı veya düşük beton kalitesi nedeniyle atmosferik CO2 ve nem donatıya ulaştığında çelik paslanarak 3–6 kat genleşir, beton örtüsünü patlatır ve taşıyıcı kesiti zayıflatır.',
      captionEn:
        'When inadequate cover or porous concrete allows CO2 and moisture to reach steel, rust expands 3–6× in volume, spalling the concrete cover and severely reducing bar cross-section.',
      observeTr: [
        'Paslanan donatılar çevresinde pas lekeleri ve tamamen kopmuş beton örtüsü (kabuk atması).',
        'Korozyon ilerledikçe etriyeler kopar, kolonun depremdeki sargılama etkisi tamamen kaybolur.',
      ],
      observeEn: [
        'Rust staining and complete delamination/spalling of the protective concrete cover.',
        'Once stirrups corrode through, seismic core confinement is completely lost.',
      ],
      credit: 'TeWeBs · Wikimedia Commons · CC BY-SA 4.0',
    },
  ],
  14: [
    {
      id: 'step14-izmit-1999',
      src: './photos/step14-izmit-1999.jpg',
      clause: 'TBDY Bölüm 15 · §15.8 Hasar Tespiti',
      titleTr: '17 Ağustos 1999 İzmit Depremi — Kolon Alt Ucunda Ağır Hasar',
      titleEn: 'August 17, 1999 İzmit Earthquake — Severe Column Base Failure',
      captionTr:
        'Seyrek etriyeli ve düşük dayanımlı betonlu kolonda plastik mafsal bölgesinde çekirdek betonu ezilmiş, boyuna donatılar burkulmuştur. TBDY Bölüm 15 performans değerlendirmesinde bu durum Göçme Bölgesi (GB) hasarıdır.',
      captionEn:
        'In a column with sparse stirrups and low-strength concrete, core concrete crushed and longitudinal bars buckled at the plastic hinge—classified as Collapse Zone (GB) under TBDY Chapter 15.',
      observeTr: [
        'Etriye aralığının genişliği boyuna donatıların dışa doğru burkulmasını engelleyememiştir.',
        'Çekirdek betonunun dağılması, kolonun eksenel yük taşıma kapasitesini tehlikeye atmıştır.',
      ],
      observeEn: [
        'Wide stirrup spacing failed to restrain outward buckling of longitudinal bars.',
        'Disintegration of the confined core critically compromises axial load capacity.',
      ],
      credit: 'NOAA National Geophysical Data Center · Public Domain',
    },
    {
      id: 'step14b-core-samples',
      src: './photos/step14b-core-samples.jpg',
      clause: 'TBDY §15.2 · Karot & Bilgi Düzeyi',
      titleTr: 'Mevcut Yapı Değerlendirmesinde Silindirik Karot Numuneleri',
      titleEn: 'Drilled Cylindrical Core Samples for Existing Building Assessment',
      captionTr:
        'Mevcut bir binanın deprem performansını belirlemek için her kattan TBDY §15.2.5 uyarınca karot numuneleri alınır, sapan değerler elenir ve mevcut beton basınç dayanımı istatistiksel olarak hesaplanır.',
      captionEn:
        'To evaluate an existing building under TBDY §15.2.5, cylindrical concrete cores are extracted from each story, outliers are screened, and characteristic existing strength is computed.',
      observeTr: [
        'Karotların boy/çap oranı (L/D ≈ 1.0) ve başlık düzlemleri basınç deneyi öncesi düzeltilir.',
        'Alınan karot sayısı ve donatı sıyırma miktarı Bilgi Düzeyi Katsayısını (0.75 veya 1.00) belirler.',
      ],
      observeEn: [
        'Core length-to-diameter ratio (L/D ≈ 1.0) and end planeness are prepared prior to crushing.',
        'Sampling density and rebar verification set the Knowledge Level Factor (0.75 or 1.00).',
      ],
      credit: 'U.S. Department of Energy · Wikimedia Commons · Public Domain',
    },
  ],
  15: [
    {
      id: 'step15-steel-frame',
      src: './photos/step15-steel-frame.jpg',
      clause: 'TBDY Bölüm 9 · §9.2–§9.3',
      titleTr: 'Çok Katlı Çelik Moment Çerçeve ve Çaprazlı Taşıyıcı Sistem',
      titleEn: 'Multi-Story Structural Steel Moment & Braced Frame',
      captionTr:
        'TBDY Bölüm 9’da çelik yapıların sünek davranışı için kesitlerin yerel burkulma (b/t) sınırlarını sağlaması, kirişlerin yanal destek mesafesinin (Lb) kontrol edilmesi ve güçlü kolon–zayıf kiriş kuralı esastır.',
      captionEn:
        'Under TBDY Chapter 9, ductile steel seismic performance relies on compact local buckling limits (b/t), adequate lateral bracing length (Lb), and the strong-column/weak-beam hierarchy.',
      observeTr: [
        'I-profil kolon ve kirişlerin rijit moment aktaran birleşim bölgeleri ve diyagonal çaprazlar.',
        'Olası plastik mafsal oluşumunda kolonların değil kiriş uçlarının akması hedeflenir.',
      ],
      observeEn: [
        'Wide-flange steel columns and beams forming rigid moment connections and braced bays.',
        'Capacity design ensures plastic hinges form in beam ends rather than columns.',
      ],
      credit: 'SSJF01 · Wikimedia Commons · CC0',
    },
  ],
  16: [
    {
      id: 'step16-timber-frame',
      src: './photos/step16-timber-frame.jpg',
      clause: 'TBDY Bölüm 12 · TS EN 1995',
      titleTr: 'Hafif Ahşap Çerçeve ve Yapısal Panel Taşıyıcı Sistem',
      titleEn: 'Light-Frame Timber & Structural Sheathed Wall Construction',
      captionTr:
        'TBDY Bölüm 12’de ahşap yapıların yatay deprem dayanımı, OSB/kontrplak yapısal levhaların dikmelere çivilenmesiyle oluşan ahşap perde paneller ve tabandaki çelik çekme (hold-down) ankrajlarıyla sağlanır.',
      captionEn:
        'In TBDY Chapter 12, lateral seismic resistance of timber buildings comes from nailed OSB/plywood shear-wall panels anchored against overturning by steel hold-down connectors.',
      observeTr: [
        'Sık aralıklı ahşap dikmeler (stud) ve üst/alt başlıklar yatay yükleri perde panellere aktarır.',
        'Perde en-boy oranı (h/b ≤ 4.0) ve kenar çivi aralığı panelin kesme kapasitesini belirler.',
      ],
      observeEn: [
        'Closely spaced timber studs with top/bottom plates transfer lateral forces into sheathed walls.',
        'Panel aspect ratio (h/b ≤ 4.0) and perimeter nail spacing govern shear wall capacity.',
      ],
      credit: 'L Maule · Wikimedia Commons · CC BY-SA 4.0',
    },
  ],
};
