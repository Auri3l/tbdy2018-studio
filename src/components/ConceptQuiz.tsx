import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle } from 'lucide-react';
import type { Lang } from '../i18n/translations';
import { UI_TEXT } from '../i18n/translations';

export interface QuizQuestion {
  questionEn: string;
  questionTr: string;
  optionsEn: string[];
  optionsTr: string[];
  correctIndex: number;
  principleEn: string;
  principleTr: string;
}

export const STEP_QUIZZES: Record<number, QuizQuestion> = {
  1: {
    questionEn: 'Why do soft soils (ZD, ZE) have smaller Fs at very high Ss (e.g. Ss = 1.50)?',
    questionTr: 'Yumuşak zeminlerde (ZD, ZE) çok yüksek Ss değerlerinde Fs neden küçülür?',
    optionsEn: [
      'Nonlinear soil damping & yielding limit peak short-period amplification',
      'Bedrock becomes stiffer under large earthquakes',
      'Table 2.1 ignores soil shear wave velocity Vs30',
    ],
    optionsTr: [
      'Doğrusal olmayan zemin sönümü ve akma kısa periyot büyütmesini sınırlar',
      'Büyük depremlerde anakaya daha rijit hale gelir',
      'Tablo 2.1 kayma dalgası hızı Vs30’u dikkate almaz',
    ],
    correctIndex: 0,
    principleEn: 'Soft soils amplify weak shaking strongly, but nonlinear hysteretic damping caps peak short-period acceleration.',
    principleTr: 'Yumuşak zeminler düşük sarsıntıyı çok büyütür; ancak büyük ivmelerde zemin doğrusal olmayan sönümle kısa periyot büyütmesini sınırlar.',
  },
  2: {
    questionEn: 'Why does Ra(T) drop linearly toward D for stiff buildings with T < TB?',
    questionTr: 'T < TB olan rijit binalarda Ra(T) neden doğrusal olarak D değerine düşer?',
    optionsEn: [
      'Equal-displacement rule breaks down at short periods; ductility demands spike',
      'Because the Importance Factor I becomes zero',
      'To increase elastic spectrum Sae(T) above 6 seconds',
    ],
    optionsTr: [
      'Kısa periyotlarda eşit yerdeğiştirme kuralı geçersizdir; süneklik talebi hızla artar',
      'Bina Önem Katsayısı I sıfır olduğu için',
      '6 saniyenin üzerinde elastik spektrumu büyütmek için',
    ],
    correctIndex: 0,
    principleEn: 'For T ≤ TB, equal-energy/ductility mechanics require higher yield strength so short-period structures do not suffer excessive plastic drift.',
    principleTr: 'T ≤ TB bölgesinde eşit yerdeğiştirme kuralı çalışmaz; kısa periyotlu yapılarda aşırı plastik ötelenmeyi önlemek için daha yüksek akma dayanımı gerekir.',
  },
  3: {
    questionEn: 'When is A31 (Limited-Ductility Frame) legally permitted in TBDY 2018?',
    questionTr: 'TBDY 2018’de A31 (Süneklik Düzeyi Sınırlı Çerçeve) hangi sınıflarda kullanılabilir?',
    optionsEn: [
      'Only in DTS = 3 and DTS = 4 (and BYS ≥ 7)',
      'In all DTS classes including DTS = 1a',
      'Only for high-rise buildings (BYS = 1)',
    ],
    optionsTr: [
      'Yalnızca DTS = 3 ve DTS = 4 sınıflarında (ve BYS ≥ 7)',
      'DTS = 1a dahil tüm sınıflarda',
      'Yalnızca yüksek binalarda (BYS = 1)',
    ],
    correctIndex: 0,
    principleEn: '§4.3.4.3 restricts A31 purely to low/moderate seismicity non-critical buildings (DTS 3, 4) because limited frames lack plastic redistribution capacity.',
    principleTr: '§4.3.4.3 uyarınca A31 yalnızca DTS 3 ve 4 binalarda kullanılabilir; yüksek sismik bölgelerde sınırlı sünek çerçeveye izin verilmez.',
  },
  4: {
    questionEn: 'Why are Tablo 4.2 effective stiffness multipliers (0.35 beam, 0.70 column) less than 1.0?',
    questionTr: 'Tablo 4.2 etkin kesit rijitliği çarpanları (kiriş 0.35, kolon 0.70) neden 1.0’dan küçüktür?',
    optionsEn: [
      'To model flexural cracking under seismic demand before yielding',
      'To artificially reduce building mass',
      'Because concrete density is 25 kN/m³',
    ],
    optionsTr: [
      'Deprem etkisi altında akma öncesi betonarme kesit çatlamasını modellemek için',
      'Bina kütlesini yapay olarak azaltmak için',
      'Beton birim hacim ağırlığı 25 kN/m³ olduğu için',
    ],
    correctIndex: 0,
    principleEn: 'Cracked stiffness increases period T and lateral drift, giving realistic force distribution and displacement demands.',
    principleTr: 'Çatlamış kesit rijitliği periyodu ve yatay ötelemeyi artırarak gerçekçi iç kuvvet dağılımı ve yerdeğiştirme talebi verir.',
  },
  5: {
    questionEn: 'Why does §4.7.3.2 cap the Rayleigh period at 1.4 · TpA for base shear?',
    questionTr: '§4.7.3.2 taban kesme kuvveti hesabında Rayleigh periyodunu neden 1.4 · TpA ile sınırlar?',
    optionsEn: [
      'To prevent over-flexible analytical models from unconservatively underestimating base shear',
      'To make the building taller than HN',
      'Because modal mass participation is always 100%',
    ],
    optionsTr: [
      'Aşırı esnek modellerin taban kesme kuvvetini güvensiz şekilde düşük çıkarmasını önlemek için',
      'Binayı HN’den daha yüksek yapmak için',
      'Modal kütle katılımı her zaman %100 olduğu için',
    ],
    correctIndex: 0,
    principleEn: 'Non-structural elements and conservative modeling can make computed Tp too long; capping at 1.4·TpA protects design strength.',
    principleTr: 'Analiz modelindeki esneklik veya taşıyıcı olmayan elemanların ihmal edilmesi Tp’yi büyütebilir; 1.4·TpA sınırı tasarım dayanımını güvenceye alır.',
  },
  6: {
    questionEn: 'What happens in an A15 dual system if shear walls carry < 40% of total overturning moment?',
    questionTr: 'A15 karma sistemde perdeler toplam devrilme momentinin %40’ından azını alırsa ne olur?',
    optionsEn: [
      'Permitted max height drops by one BYS class (BYS_min increases by 1)',
      'R factor automatically doubles',
      'All shear walls are removed from the model',
    ],
    optionsTr: [
      'İzin verilen en üst BYS bir basamak düşürülür (BYS alt sınırı 1 artar)',
      'R katsayısı otomatik olarak iki katına çıkar',
      'Tüm perdeler modelden silinir',
    ],
    correctIndex: 0,
    principleEn: '§4.3.4.5 ensures walls meaningfully control drift in dual systems; if ΣM_DEV/M_0 < 0.40, height eligibility is tightened.',
    principleTr: '§4.3.4.5 perdelerin ötelenmeyi kontrol etmesini şart koşar; %40 sağlanmazsa izin verilen bina yüksekliği bir sınıf daraltılır.',
  },
  7: {
    questionEn: 'How does TBDY 2018 penalize a B1 Weak Story with 0.60 ≤ η_ci,min < 0.80?',
    questionTr: 'TBDY 2018, 0.60 ≤ η_ci,min < 0.80 olan B1 Zayıf Kat düzensizliğini nasıl cezalandırır?',
    optionsEn: [
      'Multiplies R by 1.25 · η_ci,min for the entire building in both directions',
      'Increases R by 25%',
      'Allows ignoring torsion',
    ],
    optionsTr: [
      'Her iki doğrultuda tüm bina için R katsayısını 1.25 · η_ci,min ile çarparak küçültür',
      'R katsayısını %25 artırır',
      'Burulma hesabını devre dışı bırakır',
    ],
    correctIndex: 0,
    principleEn: 'A weak story concentrates plastic hinges in one level; reducing R by 1.25·η_ci,min demands higher strength globally.',
    principleTr: 'Zayıf kat plastik mafsalları tek katta toplar; R’nin küçültülmesi tüm binada daha yüksek dayanım sağlar.',
  },
  8: {
    questionEn: 'Which two items are OMITTED when computing interstory drift in §4.9.1.1?',
    questionTr: '§4.9.1.1 göreli kat ötelemesi hesabında hangi iki koşul DİKKATE ALINMAZ?',
    optionsEn: [
      'Both the 1.4·TpA period cap and the 0.04·mt·I·SDS·g minimum base shear',
      'Both R and I factors',
      'Both gravity loads and live loads',
    ],
    optionsTr: [
      'Hem 1.4·TpA periyot üst sınırı hem de 0.04·mt·I·SDS·g minimum taban kesme kuvveti',
      'Hem R hem de I katsayıları',
      'Hem sabit yükler hem de hareketli yükler',
    ],
    correctIndex: 0,
    principleEn: 'A stiffer lower bound on force is conservative for strength, whereas true uncapped flexibility governs real seismic displacements.',
    principleTr: 'Kuvvet alt sınırları dayanım için güvenlidir; ancak gerçek deplasman talebini üst sınırsız gerçek rijitlik/periyot belirler.',
  },
  9: {
    questionEn: 'Why does §7.3.5 require ΣM_col ≥ 1.2 · ΣM_beam at frame joints?',
    questionTr: '§7.3.5 neden düğüm noktalarında ΣM_kolon ≥ 1.2 · ΣM_kiriş koşulunu zorunlu kılar?',
    optionsEn: [
      'To force plastic hinges into ductile beams and prevent soft-story column mechanism collapse',
      'To make beams deeper than columns',
      'To eliminate stirrups in the joint core',
    ],
    optionsTr: [
      'Plastik mafsalların sünek kirişlerde oluşmasını sağlayıp kat mekanizması göçmesini önlemek için',
      'Kirişleri kolonlardan daha derin yapmak için',
      'Birleşim bölgesindeki etriyeleri kaldırmak için',
    ],
    correctIndex: 0,
    principleEn: 'Strong-Column / Weak-Beam capacity design spreads energy dissipation across all stories instead of a brittle single-story collapse.',
    principleTr: 'Güçlü Kolon / Zayıf Kiriş ilkesi enerji tüketimini tüm katlara yayarak gevrek kat mekanizması göçmesini engeller.',
  },
  10: {
    questionEn: 'In TBDY 2018 Chapter 16, what resistance factor γ_Rv divides characteristic soil bearing q_k?',
    questionTr: 'TBDY 2018 Bölüm 16’da karakteristik temel taşıma gücü q_k hangi dayanım katsayısı γ_Rv’ye bölünür?',
    optionsEn: [
      'γ_Rv = 1.4 (Tablo 16.2)',
      'γ_Rv = 1.0',
      'γ_Rv = 3.0',
    ],
    optionsTr: [
      'γ_Rv = 1.4 (Tablo 16.2)',
      'γ_Rv = 1.0',
      'γ_Rv = 3.0',
    ],
    correctIndex: 0,
    principleEn: 'TBDY 2018 uses Limit-State LRFD bearing design: q_t = q_k / 1.4 (Table 16.2) and sliding γ_Rh = 1.1.',
    principleTr: 'TBDY 2018 taşıma gücü ilkesiyle çalışır: Tablo 16.2 uyarınca q_t = q_k / 1.4 ve sürtünmede γ_Rh = 1.1 kullanılır.',
  },
  11: {
    questionEn: 'What are the mandatory hook angle and minimum tail length for §7.2.8 special seismic stirrups?',
    questionTr: '§7.2.8 özel deprem etriyelerinde kanca açısı ve en az uç düz boyu ne olmalıdır?',
    optionsEn: [
      '135° hook at both ends, tail ≥ max(6φ, 80 mm), inside bend ≥ 5φ',
      '90° hook at both ends, tail ≥ 4φ',
      'Welded directly to longitudinal bars',
    ],
    optionsTr: [
      'Her iki uçta 135° kanca, uç düz boyu ≥ max(6φ, 80 mm), iç büküm çapı ≥ 5φ',
      'Her iki uçta 90° kanca, uç boyu ≥ 4φ',
      'Boyuna donatılara doğrudan kaynaklı',
    ],
    correctIndex: 0,
    principleEn: '135° hooks anchored into the confined core prevent stirrups from opening when cover concrete spalls during cyclic shaking.',
    principleTr: '135° kancalar kabuk betonu döküldüğünde etriyenin açılmasını önleyerek çekirdek betonunu sargılı tutar.',
  },
  12: {
    questionEn: 'Under TS EN 206, what two 28-day criteria must a concrete lot satisfy for initial acceptance?',
    questionTr: 'TS EN 206 başlangıç üretimi uygunluk değerlendirmesinde 28 günlük numuneler hangi iki koşulu sağlamalıdır?',
    optionsEn: [
      'Mean f_cm ≥ f_ck + 4 MPa AND every single sample f_ci ≥ f_ck − 4 MPa',
      'Only the maximum sample ≥ f_ck',
      'Mean f_cm ≥ 0.85 · f_ck',
    ],
    optionsTr: [
      'Ortalama f_cm ≥ f_ck + 4 MPa VE tekil en küçük f_ci ≥ f_ck − 4 MPa',
      'Yalnızca en yüksek numune ≥ f_ck',
      'Ortalama f_cm ≥ 0.85 · f_ck',
    ],
    correctIndex: 0,
    principleEn: 'Requiring mean ≥ f_ck + 4 MPa accounts for batch scatter while f_ci ≥ f_ck − 4 MPa catches severely defective truckloads.',
    principleTr: 'Ortalama ≥ f_ck + 4 MPa üretim saçılmasını güvenceye alır; f_ci ≥ f_ck − 4 MPa ise kusurlu mikseri yakalar.',
  },
  13: {
    questionEn: 'Why does coastal exposure (XS1) require ≥ 40 mm cover and ≥ C30 concrete?',
    questionTr: 'Kıyı/deniz havası ortamında (XS1) neden en az 40 mm paspayı ve ≥ C30 beton istenir?',
    optionsEn: [
      'To delay chloride ion ingress & carbonation from reaching steel and causing expansive rust spalling',
      'To make the formwork heavier',
      'To eliminate stirrups in beams',
    ],
    optionsTr: [
      'Klorür iyonlarının ve karbonatlaşmanın donatıya ulaşıp paslanma ile betonu patlatmasını geciktirmek için',
      'Kalıp ağırlığını artırmak için',
      'Kirişlerde etriyeyi kaldırmak için',
    ],
    correctIndex: 0,
    principleEn: 'Dense low-permeability concrete + adequate cover is the primary defense against rebar corrosion over a 50-year design life.',
    principleTr: 'Düşük geçirimli beton ve yeterli paspayı 50 yıllık yapı ömründe korozyona karşı birincil zırhtır.',
  },
  14: {
    questionEn: 'In §15.2.5.3 core testing (N > 3), when is the lowest core sample excluded as an outlier?',
    questionTr: '§15.2.5.3 karot değerlendirmesinde (N > 3) en düşük tek numune ne zaman sapan değer olarak elenir?',
    optionsEn: [
      'When it is less than 75% of the average of the remaining cores',
      'Whenever it is below 25 MPa',
      'Never; all samples are always averaged',
    ],
    optionsTr: [
      'Geriye kalan diğer numunelerin ortalamasının %75’inden daha düşük olduğunda',
      '25 MPa’ın altında olduğunda',
      'Hiçbir zaman; tüm numuneler ortalamaya katılır',
    ],
    correctIndex: 0,
    principleEn: 'TBDY §15.2.5.3 rejects a single faulty core (< 0.75·avg_others) and then sets f_cm = max(mean − σ, 0.85·mean).',
    principleTr: 'TBDY §15.2.5.3 hatalı tekil karotu (< 0.75·diğerlerinin ort.) eler ve mevcut dayanımı max(ort − σ, 0.85·ort) olarak alır.',
  },
  15: {
    questionEn: 'Which statement is TRUE about steel seismic design in TBDY 2018 Chapter 9?',
    questionTr: 'TBDY 2018 Bölüm 9 çelik yapı deprem tasarımı için aşağıdakilerden hangisi DOĞRUDUR?',
    optionsEn: [
      'Bolts and welds cannot share load in the same connection (§9.2.3.4), and drift uses κ = 0.5',
      'Bolts and welds must always share load 50/50',
      'Protected zones allow mounting holes and shear studs',
    ],
    optionsTr: [
      'Aynı birleşimde bulon ve kaynak yük paylaşamaz (§9.2.3.4) ve göreli öteleme sınırında κ = 0.5 alınır',
      'Bulon ve kaynak her zaman %50-%50 yük paylaşmalıdır',
      'Kapasitesi korunmuş bölgelerde montaj deliği açılabilir',
    ],
    correctIndex: 0,
    principleEn: 'Weld stiffness far exceeds bolt slip stiffness, so bolts and welds cannot share seismic load; steel drift limit is halved (κ=0.5) to protect brittle partitions.',
    principleTr: 'Kaynak rijitliği bulondan çok yüksek olduğu için kuvvet paylaşımına izin verilmez; çelikte göreli öteleme sınırı κ = 0.5 ile yarıya iner.',
  },
  16: {
    questionEn: 'In TBDY 2018 Chapter 12 timber shear walls, how must overturning uplift tension T be resisted?',
    questionTr: 'TBDY 2018 Bölüm 12 ahşap perde panellerde devrilmeden doğan T çekme kuvveti nasıl karşılanmalıdır?',
    optionsEn: [
      'By steel hold-down anchors designed for D·T (§12.3.3d); nail withdrawal is prohibited (§12.4.5.3a)',
      'By nail withdrawal capacity alone',
      'By gypsum board sheathing',
    ],
    optionsTr: [
      'D·T kuvvetine göre boyutlandırılmış çelik hold-down ankrajlarıyla (§12.3.3d); çivi çekmesi yasaktır (§12.4.5.3a)',
      'Yalnızca çivilerin çekip-çıkarma dayanımıyla',
      'Alçı panel kaplamayla',
    ],
    correctIndex: 0,
    principleEn: 'Timber walls dissipate energy in sheathing nails under shear, while uplift tension must pass cleanly through D-amplified steel hold-downs.',
    principleTr: 'Ahşap perdede süneklik kaplama çivilerinden gelir; çekme kuvveti ise D ile büyütülmüş çelik hold-down ankrajlarıyla aktarılmalıdır.',
  },
};

interface ConceptQuizProps {
  step: number;
  lang: Lang;
  solved?: boolean;
  onCorrect?: () => void;
}

export const ConceptQuiz: React.FC<ConceptQuizProps> = ({ step, lang, solved, onCorrect }) => {
  const q = STEP_QUIZZES[step];
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!q) return null;
  const t = UI_TEXT[lang];
  const question = lang === 'tr' ? q.questionTr : q.questionEn;
  const options = lang === 'tr' ? q.optionsTr : q.optionsEn;
  const principle = lang === 'tr' ? q.principleTr : q.principleEn;

  return (
    <div className="card" style={{ borderStyle: 'dashed' }}>
      <div className="card-title">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <HelpCircle size={15} color="var(--accent-strong)" />
          {t.checkKnowledge}
        </span>
        {solved && (
          <span className="badge badge-pass">
            {lang === 'tr' ? 'Tamamlandı ✓' : 'Mastered ✓'}
          </span>
        )}
      </div>
      <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>{question}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
        {options.map((opt, idx) => {
          const isChosen = selected === idx;
          const isCorrect = submitted && idx === q.correctIndex;
          const isWrong = submitted && isChosen && idx !== q.correctIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSelected(idx);
                setSubmitted(false);
              }}
              style={{
                textAlign: 'left',
                padding: '8px 11px',
                borderRadius: 6,
                border: `1px solid ${
                  isCorrect
                    ? 'var(--pass)'
                    : isWrong
                      ? 'var(--fail)'
                      : isChosen
                        ? 'var(--accent)'
                        : 'var(--border)'
                }`,
                background: isCorrect
                  ? 'var(--pass-soft)'
                  : isWrong
                    ? 'var(--fail-soft)'
                    : isChosen
                      ? 'var(--accent-soft)'
                      : 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: 12.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <span>{opt}</span>
              {isCorrect && <CheckCircle2 size={15} color="var(--pass)" />}
              {isWrong && <XCircle size={15} color="var(--fail)" />}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          disabled={selected === null}
          onClick={() => {
            setSubmitted(true);
            if (selected === q.correctIndex && onCorrect) {
              onCorrect();
            }
          }}
        >
          {t.submitAnswer}
        </button>
        {submitted && (
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--cyan)' }}>{t.corePrinciple}:</strong> {principle}
          </div>
        )}
      </div>
    </div>
  );
};
