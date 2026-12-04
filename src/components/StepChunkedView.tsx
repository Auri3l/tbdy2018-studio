import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Layers,
  LayoutList,
} from 'lucide-react';
import type { StepMicroLesson } from '../data/microLessons';
import type { Lang } from '../i18n/translations';
import { MicroStepStage } from './MicroStepStage';

export interface StepChunkedViewProps {
  step: number;
  lang: Lang;
  lesson: StepMicroLesson;
  photoSlot: React.ReactNode;
  guideSlot: React.ReactNode;
  visualsSlot: React.ReactNode;
  handCalcSlot: React.ReactNode;
  quizSlot: React.ReactNode;
  tourOpen: boolean;
}

type ViewMode = 'guided' | 'full';
type StageId = 1 | 2 | 3 | 4 | 5;

interface StageDef {
  id: StageId;
  labelTr: string;
  labelEn: string;
}

const STAGES: StageDef[] = [
  { id: 1, labelTr: '1. Örnek & Saha', labelEn: '1. Example & Field' },
  { id: 2, labelTr: '2. Tekil İşlemler', labelEn: '2. Operations' },
  { id: 3, labelTr: '3. Grafik & Tablo', labelEn: '3. Charts & Tables' },
  { id: 4, labelTr: '4. El Hesabı', labelEn: '4. Hand Calcs' },
  { id: 5, labelTr: '5. Mini Test', labelEn: '5. Mini Quiz' },
];

export const StepChunkedView: React.FC<StepChunkedViewProps> = ({
  step,
  lang,
  lesson,
  photoSlot,
  guideSlot,
  visualsSlot,
  handCalcSlot,
  quizSlot,
  tourOpen,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('guided');
  const [activeStage, setActiveStage] = useState<StageId>(1);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    setActiveStage(1);
    setGuideOpen(false);
  }, [step]);

  const isTr = lang === 'tr';
  const effectiveMode: ViewMode = tourOpen ? 'full' : viewMode;
  const hookText = isTr ? lesson.hookTr : lesson.hookEn;

  const handleStageSelect = (id: StageId) => {
    setActiveStage(id);
    if (!tourOpen && viewMode === 'full') {
      setViewMode('guided');
    }
  };

  return (
    <div className="chunk-shell">
      <div className="chunk-topbar">
        <div
          className="chunk-tabs"
          role="tablist"
          aria-label={isTr ? 'Adım içi aşamalar' : 'Step learning stages'}
        >
          {STAGES.map((stage) => {
            const isActive =
              effectiveMode === 'guided' && activeStage === stage.id;
            const isCompleted =
              effectiveMode === 'guided' && activeStage > stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`chunk-tab ${isActive ? 'active' : ''} ${
                  isCompleted ? 'completed' : ''
                }`.trim()}
                onClick={() => handleStageSelect(stage.id)}
              >
                {isTr ? stage.labelTr : stage.labelEn}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="chunk-mode-btn"
          disabled={tourOpen}
          title={
            tourOpen
              ? isTr
                ? 'Rehberli anlatım açıkken tüm sayfa görünür'
                : 'Full page stays visible during guided walkthrough'
              : undefined
          }
          onClick={() =>
            setViewMode((prev) => (prev === 'guided' ? 'full' : 'guided'))
          }
        >
          {effectiveMode === 'guided' ? (
            <>
              <LayoutList size={13} />
              {isTr ? 'Tüm Sayfayı Göster' : 'Show Full Page'}
            </>
          ) : (
            <>
              <Layers size={13} />
              {isTr ? 'Adım Adım Mod' : 'Step-by-Step Mode'}
            </>
          )}
        </button>
      </div>

      {effectiveMode === 'full' ? (
        <div className="chunk-body chunk-body-full">
          {photoSlot}
          {guideSlot}
          {visualsSlot}
          {handCalcSlot}
          {quizSlot}
        </div>
      ) : (
        <div className="chunk-body">
          {activeStage === 1 && (
            <>
              {hookText && (
                <div className="chunk-hook">
                  <p>{hookText}</p>
                </div>
              )}

              {photoSlot}

              {guideSlot && (
                <div className="chunk-guide-collapse">
                  <button
                    type="button"
                    className="chunk-guide-toggle"
                    aria-expanded={guideOpen}
                    onClick={() => setGuideOpen((v) => !v)}
                  >
                    <BookOpen size={14} />
                    <span>
                      {isTr
                        ? 'Adım Rehberi & Kavram Özeti (İsteğe Bağlı)'
                        : 'Step Guide & Concept Summary (Optional)'}
                    </span>
                    {guideOpen ? (
                      <ChevronDown size={14} />
                    ) : (
                      <ChevronRight size={14} />
                    )}
                  </button>
                  {guideOpen && (
                    <div className="chunk-guide-content">{guideSlot}</div>
                  )}
                </div>
              )}

              <div className="chunk-next-bar">
                <span />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveStage(2)}
                >
                  {isTr
                    ? 'Adım Adım İşlemlere Başla'
                    : 'Start Step-by-Step Operations'}
                  <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}

          {activeStage === 2 && (
            <MicroStepStage
              lesson={lesson}
              lang={lang}
              onCompleteAll={() => setActiveStage(3)}
            />
          )}

          {activeStage === 3 && (
            <>
              {visualsSlot}
              <div className="chunk-next-bar">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setActiveStage(2)}
                >
                  <ArrowLeft size={14} />
                  {isTr ? 'Tekil İşlemler' : 'Single Operations'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveStage(4)}
                >
                  {isTr ? 'El Hesabına Geç' : 'Continue to Hand Calcs'}
                  <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}

          {activeStage === 4 && (
            <>
              {handCalcSlot}
              <div className="chunk-next-bar">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setActiveStage(3)}
                >
                  <ArrowLeft size={14} />
                  {isTr ? 'Grafik & Tablo' : 'Charts & Tables'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveStage(5)}
                >
                  {isTr ? 'Mini Teste Geç' : 'Continue to Mini Quiz'}
                  <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}

          {activeStage === 5 && (
            <>
              {quizSlot}
              <div className="chunk-next-bar">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setActiveStage(4)}
                >
                  <ArrowLeft size={14} />
                  {isTr ? 'El Hesabı' : 'Hand Calcs'}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setActiveStage(1)}
                >
                  {isTr ? 'Örnek & Sahaya Dön' : 'Back to Example & Field'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
