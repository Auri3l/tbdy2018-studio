import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Eye, EyeOff, Printer, X } from 'lucide-react';
import type { HandCalcSheetData, TbdyCalculationResult } from '../engine';
import type { Lang } from '../i18n/translations';
import { PHASES_META, STEPS_META } from '../i18n/translations';
import { MathTex } from './MathFormula';

interface HandCalcWorkbookModalProps {
  open: boolean;
  onClose: () => void;
  sheets: HandCalcSheetData[];
  result: TbdyCalculationResult;
  solvedSteps: number[];
  onJumpStep: (step: number) => void;
  lang: Lang;
}

export const HandCalcWorkbookModal: React.FC<HandCalcWorkbookModalProps> = ({
  open,
  onClose,
  sheets,
  result,
  solvedSteps,
  onJumpStep,
  lang,
}) => {
  const isTr = lang === 'tr';
  const [phaseFilter, setPhaseFilter] = useState<number>(0); // 0 = all
  const [examMode, setExamMode] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = sheets.filter((s) => {
    if (phaseFilter === 0) return true;
    const meta = STEPS_META.find((m) => m.id === s.step);
    return meta?.phase === phaseFilter;
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: 1020 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 12,
            paddingBottom: 10,
            borderBottom: '1px solid var(--border)',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>
              {isTr
                ? 'TBDY 2018 El Hesabı Defteri (16 Adım)'
                : 'TBDY 2018 Hand Calculation Workbook (16 Steps)'}
            </h2>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
              {result.location.name} · {isTr ? 'Zemin' : 'Soil'} {result.input.soilClass} · DTS{' '}
              {result.classification.dts} · BYS {result.classification.bys} ·{' '}
              {result.input.concreteGrade}/{result.input.rebarGrade} ·{' '}
              {isTr
                ? `Çözülen Pratik: ${solvedSteps.length}/16`
                : `Solved Practice: ${solvedSteps.length}/16`}
            </div>
          </div>

          <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${examMode ? 'btn-primary' : ''}`}
              onClick={() => setExamMode((v) => !v)}
            >
              {examMode ? <Eye size={14} /> : <EyeOff size={14} />}
              {examMode
                ? isTr
                  ? 'Çözümleri Göster'
                  : 'Show Solutions'
                : isTr
                  ? 'Sınav Kağıdı Modu'
                  : 'Exam Worksheet Mode'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              {isTr ? 'Yazdır / PDF' : 'Print / PDF'}
            </button>
            <button type="button" className="btn btn-sm" onClick={onClose}>
              <X size={14} />
              {isTr ? 'Kapat' : 'Close'}
            </button>
          </div>
        </div>

        {/* Phase Filter */}
        <div className="subtabs no-print" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className={`subtab ${phaseFilter === 0 ? 'active' : ''}`}
            onClick={() => setPhaseFilter(0)}
          >
            {isTr ? 'Tümü (16)' : 'All (16)'}
          </button>
          {PHASES_META.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`subtab ${phaseFilter === p.id ? 'active' : ''}`}
              onClick={() => setPhaseFilter(p.id)}
            >
              {isTr ? p.titleTr : p.titleEn}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map((sheet) => {
            const isSolved = solvedSteps.includes(sheet.step);
            return (
              <div key={sheet.step} className="ruled-pad workbook-sheet">
                <div className="ruled-pad-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="badge badge-clause">
                      {isTr ? `ADIM ${sheet.step}` : `STEP ${sheet.step}`}
                    </span>
                    <span className="badge badge-clause">{sheet.clause}</span>
                    <strong style={{ fontSize: 14 }}>
                      {isTr ? sheet.titleTr : sheet.titleEn}
                    </strong>
                    {isSolved && (
                      <span className="badge badge-pass">
                        <CheckCircle2 size={12} /> {isTr ? 'Çözüldü' : 'Solved'}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm no-print"
                    onClick={() => {
                      onJumpStep(sheet.step);
                      onClose();
                    }}
                  >
                    {isTr ? 'Adıma Git' : 'Go to Step'} <ArrowUpRight size={13} />
                  </button>
                </div>

                <div className="ruled-pad-body">
                  <div className="givens-strip">
                    <span className="givens-label">{isTr ? 'Verilenler:' : 'Givens:'}</span>
                    {sheet.givens.map((g, idx) => (
                      <span key={idx} className="given-chip">
                        <MathTex tex={g.symbol} /> = <strong className="mono">{g.value}</strong>
                      </span>
                    ))}
                  </div>

                  <div className="ruled-lines">
                    {sheet.lines.map((line) => (
                      <div key={line.stepNo} className="ruled-line">
                        <div className="ruled-line-num">{line.stepNo}.</div>
                        <div className="ruled-line-main">
                          <div className="ruled-line-desc">
                            {isTr ? line.descTr : line.descEn}
                          </div>
                          <div className="ruled-line-math">
                            <div style={{ fontSize: 13 }}>
                              <MathTex tex={line.formulaTex} />
                            </div>
                            {!examMode ? (
                              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                <MathTex tex={line.calcTex} />
                              </div>
                            ) : (
                              <div className="exam-blank-line">
                                {isTr ? 'Ara işlem: ________________________________________' : 'Work: ________________________________________'}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ruled-line-res">
                          {!examMode ? (
                            <span className="formula-result">
                              <MathTex tex={line.resultText} />
                            </span>
                          ) : (
                            <span className="formula-result" style={{ minWidth: 90, textAlign: 'center' }}>
                              _______
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="why-box">
                    <strong>{isTr ? 'Pratik Soru: ' : 'Practice Prompt: '}</strong>
                    {isTr ? sheet.practice.promptTr : sheet.practice.promptEn}
                    {!examMode && (
                      <span className="mono" style={{ marginLeft: 8, color: 'var(--cyan)' }}>
                        [{sheet.practice.expectedValue.toFixed(3)}{' '}
                        {sheet.practice.unit === '-' ? '' : sheet.practice.unit}]
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
