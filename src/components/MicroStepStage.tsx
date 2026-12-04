import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lightbulb } from 'lucide-react';
import type { StepMicroLesson } from '../data/microLessons';
import type { Lang } from '../i18n/translations';
import { MathTex } from './MathFormula';

export interface MicroStepStageProps {
  lesson: StepMicroLesson;
  lang: Lang;
  onCompleteAll?: () => void;
}

export const MicroStepStage: React.FC<MicroStepStageProps> = ({
  lesson,
  lang,
  onCompleteAll,
}) => {
  const [opIndex, setOpIndex] = useState(0);

  useEffect(() => {
    setOpIndex(0);
  }, [lesson.step]);

  const total = lesson.operations.length;
  if (total === 0) return null;

  const safeIndex = Math.min(opIndex, total - 1);
  const op = lesson.operations[safeIndex];
  const isTr = lang === 'tr';
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === total - 1;

  const title = isTr ? op.titleTr : op.titleEn;
  const question = isTr ? op.questionTr : op.questionEn;
  const setup = isTr ? op.exampleSetupTr : op.exampleSetupEn;
  const takeaway = isTr ? op.takeawayTr : op.takeawayEn;

  return (
    <section
      className="micro-stage"
      aria-label={isTr ? 'Tekil İşlem Adımları' : 'Single-Operation Steps'}
    >
      <div className="micro-progress">
        <span className="micro-progress-label mono">
          {isTr
            ? `İşlem ${safeIndex + 1} / ${total}`
            : `Operation ${safeIndex + 1} / ${total}`}
        </span>
        <div
          className="micro-dots"
          role="tablist"
          aria-label={isTr ? 'İşlem seçimi' : 'Select operation'}
        >
          {lesson.operations.map((item, idx) => {
            const itemTitle = isTr ? item.titleTr : item.titleEn;
            const stateClass =
              idx === safeIndex ? 'active' : idx < safeIndex ? 'done' : '';
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={`${idx + 1}. ${itemTitle}`}
                title={`${idx + 1}. ${itemTitle}`}
                className={`micro-dot ${stateClass}`.trim()}
                onClick={() => setOpIndex(idx)}
              >
                {idx < safeIndex ? <Check size={12} /> : idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <article className="micro-card">
        <div className="micro-card-head">
          <span className="badge badge-clause">{op.tag}</span>
        </div>

        <h3 className="micro-title">{title}</h3>
        <p className="micro-question">{question}</p>

        <div className="micro-setup">
          <div className="micro-setup-label">
            {isTr ? 'Örnek Durum' : 'Concrete Example'}
          </div>
          <p>{setup}</p>
        </div>

        <div className="micro-calc-box">
          <div className="micro-calc-lines">
            <div className="micro-calc-formula">
              <MathTex tex={op.latexFormula} display />
            </div>
            {op.latexSubstitution && (
              <div className="micro-calc-sub">
                <MathTex tex={op.latexSubstitution} display />
              </div>
            )}
          </div>
          <div className="formula-result">{op.resultLabel}</div>
        </div>

        <div className="micro-takeaway">
          <span className="micro-takeaway-label">
            <Lightbulb size={14} />
            {isTr ? 'Pratik Çıkarım:' : 'Key Takeaway:'}
          </span>
          <span>{takeaway}</span>
        </div>
      </article>

      <div className="micro-nav">
        <button
          type="button"
          className="btn"
          disabled={isFirst}
          onClick={() => setOpIndex((i) => Math.max(0, i - 1))}
        >
          <ArrowLeft size={14} />
          {isTr ? 'Önceki İşlem' : 'Previous Operation'}
        </button>

        {isLast ? (
          <button
            type="button"
            className="btn btn-primary micro-finish-btn"
            onClick={() => onCompleteAll?.()}
          >
            {isTr ? 'Görsel & Detaya Geç' : 'Continue to Visuals & Details'}
            <ArrowRight size={14} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setOpIndex((i) => Math.min(total - 1, i + 1))}
          >
            {isTr ? 'Sıradaki İşlem' : 'Next Operation'}
            <ArrowRight size={14} />
          </button>
        )}
      </div>
    </section>
  );
};
