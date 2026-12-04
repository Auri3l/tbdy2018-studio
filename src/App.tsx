import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
  Globe,
  Moon,
  Play,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import {
  DEFAULT_BUILDING_INPUT,
  TEACHING_SCENARIOS,
  buildHandCalcSteps,
  runTbdy2018,
} from './engine';
import type { BuildingInput } from './engine';
import { PHASES_META, STEPS_META, UI_TEXT } from './i18n/translations';
import type { Lang } from './i18n/translations';
import { buildWalkthroughScenes } from './data/walkthroughScenes';
import { buildMicroLesson } from './data/microLessons';
import { ParameterPanel } from './components/ParameterPanel';
import { ReportModal } from './components/ReportModal';
import { ConceptQuiz } from './components/ConceptQuiz';
import { TeachingBriefCard } from './components/TeachingBriefCard';
import { FieldPhotoGallery } from './components/FieldPhotoGallery';
import { HandCalcCard } from './components/HandCalcCard';
import { HandCalcWorkbookModal } from './components/HandCalcWorkbookModal';
import { WalkthroughPlayer } from './components/WalkthroughPlayer';
import { StepChunkedView } from './components/StepChunkedView';
import { Step1Hazard } from './components/steps/Step1Hazard';
import { Step2Spectrum } from './components/steps/Step2Spectrum';
import { Step3Classification } from './components/steps/Step3Classification';
import { Step4MassStiffness } from './components/steps/Step4MassStiffness';
import { Step5PeriodModal } from './components/steps/Step5PeriodModal';
import { Step6SeismicForces } from './components/steps/Step6SeismicForces';
import { Step7Irregularities } from './components/steps/Step7Irregularities';
import { Step8DriftPDelta } from './components/steps/Step8DriftPDelta';
import { Step9RcDetailing } from './components/steps/Step9RcDetailing';
import { Step10Foundation } from './components/steps/Step10Foundation';
import { Step11SiteExecution } from './components/steps/Step11SiteExecution';
import { Step12ConcretePouring } from './components/steps/Step12ConcretePouring';
import { Step13MaintenanceDurability } from './components/steps/Step13MaintenanceDurability';
import { Step14DamageAssessment } from './components/steps/Step14DamageAssessment';
import { Step15SteelStructures } from './components/steps/Step15SteelStructures';
import { Step16TimberStructures } from './components/steps/Step16TimberStructures';

export function App() {
  const [input, setInput] = useState<BuildingInput>(DEFAULT_BUILDING_INPUT);
  const [activeScenarioId, setActiveScenarioId] = useState<string>('tuzla_ref');
  const [activeStep, setActiveStep] = useState<number>(1);
  const [lang, setLang] = useState<Lang>('tr');
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [showParams, setShowParams] = useState<boolean>(false);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const [workbookOpen, setWorkbookOpen] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState<boolean>(false);
  const [tourSceneIndex, setTourSceneIndex] = useState<number>(0);
  const [solvedHandCalcs, setSolvedHandCalcs] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('tbdy2018_handcalc_solved');
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });
  const [masteredSteps, setMasteredSteps] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('tbdy2018_mastered_steps');
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  const markHandCalcSolved = (stepId: number) => {
    setSolvedHandCalcs((prev) => {
      if (prev.includes(stepId)) return prev;
      const next = [...prev, stepId];
      try {
        localStorage.setItem('tbdy2018_handcalc_solved', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const markMastered = (stepId: number) => {
    setMasteredSteps((prev) => {
      if (prev.includes(stepId)) return prev;
      const next = [...prev, stepId];
      try {
        localStorage.setItem('tbdy2018_mastered_steps', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'tr'
        ? 'TBDY 2018 Stüdyosu — Betonarme Deprem Tasarımı'
        : 'TBDY 2018 Studio — Reinforced Concrete Seismic Design';
  }, [lang]);

  const result = useMemo(() => runTbdy2018(input), [input]);
  const handCalcSheets = useMemo(() => buildHandCalcSteps(result), [result]);
  const walkthroughScenes = useMemo(
    () => buildWalkthroughScenes(result, lang),
    [result, lang]
  );
  const currentMicroLesson = useMemo(
    () => buildMicroLesson(activeStep, result, input, lang),
    [activeStep, result, input, lang]
  );
  const currentHandCalc =
    handCalcSheets.find((s) => s.step === activeStep) ?? handCalcSheets[0];

  const startTourAtStep = (stepId: number) => {
    const idx = walkthroughScenes.findIndex((sc) => sc.step === stepId);
    setTourSceneIndex(idx >= 0 ? idx : 0);
    setTourOpen(true);
  };
  const t = UI_TEXT[lang];
  const isTr = lang === 'tr';
  const currentMeta = STEPS_META.find((s) => s.id === activeStep) ?? STEPS_META[0];

  const handleInputChange = (next: BuildingInput) => {
    setActiveScenarioId('custom');
    setInput(next);
  };

  const handleScenario = (id: string) => {
    const sc = TEACHING_SCENARIOS.find((s) => s.id === id);
    if (!sc) return;
    setActiveScenarioId(id);
    setInput(sc.apply(DEFAULT_BUILDING_INPUT));
  };

  const getStepMetric = (stepId: number): string => {
    switch (stepId) {
      case 1:
        return `SDS=${result.hazard.dd2.sds.toFixed(2)} · SD1=${result.hazard.dd2.sd1.toFixed(2)}`;
      case 2:
        return `TB=${result.hazard.dd2.tb.toFixed(2)}s · R=${result.seismicX.rEffective.toFixed(1)}`;
      case 3:
        return `DTS ${result.classification.dts} · BYS ${result.classification.bys}`;
      case 4:
        return `W=${result.massStiffness.totalWeight.toFixed(0)} kN`;
      case 5:
        return `Tp=${result.seismicX.tpRayleigh.toFixed(2)}s`;
      case 6:
        return `VtE=${result.seismicX.vte.toFixed(0)} kN`;
      case 7:
        return `ηb=${result.irregularities.maxEtaB.toFixed(2)} · ηc=${result.irregularities.minEtaC.toFixed(2)}`;
      case 8:
        return `${isTr ? 'Öteleme' : 'Drift'} ${(Math.max(result.driftPDelta.maxDriftX, result.driftPDelta.maxDriftY) * 100).toFixed(2)}%`;
      case 9:
        return `${input.concreteGrade}/${input.rebarGrade}`;
      case 10:
        return `qmax=${result.foundation.qMax.toFixed(0)} kPa`;
      case 11:
        return isTr ? '§7.2.8 Saha Kontrol' : '§7.2.8 Site QC';
      case 12:
        return isTr ? 'TS EN 206 / Kür' : 'TS EN 206 / Cure';
      case 13:
        return isTr ? '50 Yıl Durabilite' : '50-Yr Durability';
      case 14:
        return isTr ? 'Bölüm 15 & Hasar' : 'Ch. 15 & Damage';
      case 15:
        return isTr ? 'Bölüm 9 · Çelik' : 'Ch. 9 · Steel';
      case 16:
        return isTr ? 'Bölüm 12 · Ahşap' : 'Ch. 12 · Timber';
      default:
        return '';
    }
  };

  const failCount = result.allChecks.filter((c) => c.status === 'fail').length;
  const warnCount = result.allChecks.filter((c) => c.status === 'warn').length;

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-brand">
          <div className="brand-badge">§18</div>
          <div>
            <div className="brand-title">{t.appTitle}</div>
            <div className="brand-sub">{t.appSub}</div>
          </div>
        </div>

        <div className="scenario-bar">
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 600 }}>
            {t.scenarioLabel}
          </span>
          {TEACHING_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className={`scenario-pill ${activeScenarioId === sc.id ? 'active' : ''}`}
              title={isTr ? sc.descTr : sc.descEn}
              onClick={() => handleScenario(sc.id)}
            >
              {isTr ? sc.labelTr : sc.labelEn}
            </button>
          ))}
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              if (tourOpen) {
                setTourOpen(false);
              } else {
                setTourSceneIndex(0);
                setTourOpen(true);
              }
            }}
          >
            <Play size={13} /> {t.guidedTour}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setWorkbookOpen(true)}
          >
            <BookOpen size={14} /> {t.handCalc}
            <span className="badge badge-clause">{solvedHandCalcs.length}/16</span>
          </button>
          <span
            className="badge badge-clause"
            title={isTr ? 'Tamamlanan Adım Kavram Testleri' : 'Mastered Step Quizzes'}
          >
            <Award size={12} /> {isTr ? 'Ustalık' : 'Mastery'}: {masteredSteps.length}/16
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setLang((l) => (l === 'en' ? 'tr' : 'en'))}
          >
            <Globe size={14} /> {lang.toUpperCase()}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${showParams ? 'btn-primary' : ''}`}
            onClick={() => setShowParams((s) => !s)}
          >
            <SlidersHorizontal size={14} /> {t.parameters}
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setReportOpen(true)}>
            <ClipboardCheck size={14} /> {t.fullReport}
            {failCount > 0 ? (
              <span className="badge badge-fail">{failCount}</span>
            ) : warnCount > 0 ? (
              <span className="badge badge-warn">{warnCount}</span>
            ) : (
              <span className="badge badge-pass">{isTr ? 'UYGUN' : 'OK'}</span>
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className={`workspace-grid ${showParams ? 'with-params' : ''}`}>
        {/* Left Stepper grouped by 4 Lifecycle Phases */}
        <nav className="stepper-sidebar" aria-label="TBDY 2018 Steps" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 60px)' }}>
          {PHASES_META.map((phase) => (
            <div key={phase.id} style={{ marginBottom: 10 }}>
              <div className="stepper-phase-label">
                {isTr ? phase.titleTr : phase.titleEn}
              </div>
              {STEPS_META.filter((s) => s.phase === phase.id).map((step) => {
                const st = result.stepStatuses[step.id] ?? 'pass';
                return (
                  <button
                    key={step.id}
                    type="button"
                    className={`stepper-item ${activeStep === step.id ? 'active' : ''}`}
                    onClick={() => setActiveStep(step.id)}
                  >
                    <span className="step-num">{step.id}</span>
                    <div>
                      <div className="step-title">{isTr ? step.titleTr : step.titleEn}</div>
                      <div className="step-metric">{getStepMetric(step.id)}</div>
                    </div>
                    <span className={`status-dot ${st}`} title={st.toUpperCase()} />
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Center Stage */}
        <main className={`main-stage ${tourOpen ? 'tour-active' : ''}`}>
          <div className="step-header" data-tour="header">
            <div>
              <div className="step-kicker">
                {isTr ? `ADIM ${currentMeta.id} / 16` : `STEP ${currentMeta.id} OF 16`} · {currentMeta.clause}
              </div>
              <h1 className="step-heading">
                {isTr ? currentMeta.titleTr : currentMeta.titleEn}
              </h1>
              <p className="step-lead">{isTr ? currentMeta.leadTr : currentMeta.leadEn}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <button
                type="button"
                className="btn btn-sm no-print"
                onClick={() => startTourAtStep(activeStep)}
                title={isTr ? 'Bu adımı video gibi anlat' : 'Narrate this step'}
              >
                <Play size={12} /> {t.explainThisStep}
              </button>
              <span className={`badge badge-${result.stepStatuses[activeStep] ?? 'pass'}`}>
                {result.stepStatuses[activeStep] === 'pass'
                  ? t.pass
                  : result.stepStatuses[activeStep] === 'warn'
                    ? t.warn
                    : t.fail}
              </span>
            </div>
          </div>

          <StepChunkedView
            step={activeStep}
            lang={lang}
            lesson={currentMicroLesson}
            tourOpen={tourOpen}
            photoSlot={<FieldPhotoGallery step={activeStep} lang={lang} />}
            guideSlot={
              <div data-tour="guide">
                <TeachingBriefCard step={activeStep} lang={lang} />
              </div>
            }
            visualsSlot={
              <div data-tour="stage" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {activeStep === 1 && (
                  <Step1Hazard input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 2 && (
                  <Step2Spectrum input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 3 && (
                  <Step3Classification input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 4 && (
                  <Step4MassStiffness input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 5 && (
                  <Step5PeriodModal input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 6 && (
                  <Step6SeismicForces input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 7 && (
                  <Step7Irregularities input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 8 && (
                  <Step8DriftPDelta input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 9 && (
                  <Step9RcDetailing input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 10 && (
                  <Step10Foundation input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 11 && (
                  <Step11SiteExecution input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 12 && (
                  <Step12ConcretePouring input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 13 && (
                  <Step13MaintenanceDurability input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 14 && (
                  <Step14DamageAssessment input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 15 && (
                  <Step15SteelStructures input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
                {activeStep === 16 && (
                  <Step16TimberStructures input={input} onChange={handleInputChange} result={result} lang={lang} />
                )}
              </div>
            }
            handCalcSlot={
              <div data-tour="handcalc">
                <HandCalcCard
                  sheet={currentHandCalc}
                  lang={lang}
                  solved={solvedHandCalcs.includes(activeStep)}
                  onSolved={() => markHandCalcSolved(activeStep)}
                  onOpenWorkbook={() => setWorkbookOpen(true)}
                />
              </div>
            }
            quizSlot={
              <div data-tour="quiz">
                <ConceptQuiz
                  key={activeStep}
                  step={activeStep}
                  lang={lang}
                  solved={masteredSteps.includes(activeStep)}
                  onCorrect={() => markMastered(activeStep)}
                />
              </div>
            }
          />

          <div className="step-footer-nav">
            <button
              type="button"
              className="btn"
              disabled={activeStep === 1}
              onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft size={15} /> {t.prevStep}
            </button>
            <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {activeStep} / 16
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={activeStep === 16}
              onClick={() => setActiveStep((s) => Math.min(16, s + 1))}
            >
              {t.nextStep} <ChevronRight size={15} />
            </button>
          </div>
        </main>

        {/* Right Parameter Inspector */}
        {showParams && (
          <ParameterPanel input={input} onChange={handleInputChange} lang={lang} />
        )}
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        result={result}
        masteredCount={masteredSteps.length}
        onJumpStep={(step) => setActiveStep(step)}
        lang={lang}
      />

      <HandCalcWorkbookModal
        open={workbookOpen}
        onClose={() => setWorkbookOpen(false)}
        sheets={handCalcSheets}
        result={result}
        solvedSteps={solvedHandCalcs}
        onJumpStep={(step) => setActiveStep(step)}
        lang={lang}
      />

      <WalkthroughPlayer
        open={tourOpen}
        scenes={walkthroughScenes}
        sceneIndex={tourSceneIndex}
        onSceneChange={setTourSceneIndex}
        onNavigateStep={(step) => setActiveStep(step)}
        onClose={() => setTourOpen(false)}
        lang={lang}
      />
    </div>
  );
}

export default App;
