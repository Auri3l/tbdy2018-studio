import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import type { HandCalcSheetData } from '../engine';
import type { Lang } from '../i18n/translations';
import { MathTex } from './MathFormula';

interface HandCalcCardProps {
  sheet: HandCalcSheetData;
  lang: Lang;
  solved: boolean;
  onSolved: () => void;
  onOpenWorkbook: () => void;
}

export const HandCalcCard: React.FC<HandCalcCardProps> = ({
  sheet,
  lang,
  solved,
  onSolved,
  onOpenWorkbook,
}) => {
  const isTr = lang === 'tr';
  const [expanded, setExpanded] = useState(true);
  const [blindMode, setBlindMode] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showExact, setShowExact] = useState(false);
  const [answerText, setAnswerText] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'pass' | 'fail'>('idle');
  const [errPct, setErrPct] = useState<number | null>(null);

  useEffect(() => {
    setAnswerText('');
    setFeedback('idle');
    setErrPct(null);
    setShowHint(false);
    setShowExact(false);
  }, [sheet.step]);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = answerText.trim().replace(',', '.');
    const parsed = Number.parseFloat(normalized);
    if (!Number.isFinite(parsed)) {
      setFeedback('fail');
      setErrPct(null);
      return;
    }
    const expected = sheet.practice.expectedValue;
    const tolAbs = Math.max(
      Math.abs(expected) * (sheet.practice.tolerancePct / 100),
      0.015
    );
    const diff = Math.abs(parsed - expected);
    const pct =
      Math.abs(expected) > 1e-6 ? (diff / Math.abs(expected)) * 100 : diff * 100;
    setErrPct(pct);

    if (diff <= tolAbs) {
      setFeedback('pass');
      onSolved();
    } else {
      setFeedback('fail');
    }
  };

  return (
    <section className="ruled-pad" aria-label={isTr ? 'El Hesabı Rehberi' : 'Hand Calculation Guide'}>
      <div className="ruled-pad-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-clause">
            <Calculator size={12} /> {isTr ? 'EL HESABI REHBERİ' : 'HAND CALCULATION PAD'}
          </span>
          <span className="badge badge-clause">{sheet.clause}</span>
          {solved && (
            <span className="badge badge-pass">
              <CheckCircle2 size={12} /> {isTr ? 'El Hesabı Çözüldü' : 'Solved by Hand'}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${blindMode ? 'btn-primary' : ''}`}
            onClick={() => setBlindMode((b) => !b)}
          >
            {blindMode ? <Eye size={13} /> : <EyeOff size={13} />}
            {blindMode
              ? isTr
                ? 'Çözümü Göster'
                : 'Show Solution'
              : isTr
                ? 'Çözümü Gizle'
                : 'Hide Solution'}
          </button>
          <button type="button" className="btn btn-sm" onClick={onOpenWorkbook}>
            <BookOpen size={13} />
            {isTr ? 'Tam Defter (16 Adım)' : 'Full Workbook (16 Steps)'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="ruled-pad-body">
          <div>
            <h3 style={{ margin: 0, fontSize: 15, color: 'var(--text-primary)' }}>
              {isTr ? sheet.titleTr : sheet.titleEn}
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--text-secondary)' }}>
              {isTr ? sheet.goalTr : sheet.goalEn}
            </p>
          </div>

          {/* Verilenler / Givens */}
          <div className="givens-strip">
            <span className="givens-label">{isTr ? 'Verilenler:' : 'Givens:'}</span>
            {sheet.givens.map((g, idx) => (
              <span key={idx} className="given-chip" title={isTr ? g.labelTr : g.labelEn}>
                <MathTex tex={g.symbol} /> = <strong className="mono">{g.value}</strong>
              </span>
            ))}
          </div>

          {/* Numbered Ruled Lines */}
          <div className="ruled-lines">
            {sheet.lines.map((line) => (
              <div key={line.stepNo} className="ruled-line">
                <div className="ruled-line-num">{line.stepNo}.</div>
                <div className="ruled-line-main">
                  <div className="ruled-line-desc">
                    {isTr ? line.descTr : line.descEn}
                  </div>
                  <div className="ruled-line-math">
                    <div style={{ fontSize: 13.5 }}>
                      <MathTex tex={line.formulaTex} />
                    </div>
                    {!blindMode ? (
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        <MathTex tex={line.calcTex} />
                      </div>
                    ) : (
                      <div className="blind-placeholder">
                        {isTr
                          ? 'Kağıt ve hesap makinesiyle ara adımları kendiniz yazıp aşağıdaki kutudan doğrulayın...'
                          : 'Work out intermediate arithmetic on paper and verify in the practice box below...'}
                      </div>
                    )}
                  </div>
                </div>
                <div className="ruled-line-res">
                  {!blindMode ? (
                    <span className="formula-result">
                      <MathTex tex={line.resultText} />
                    </span>
                  ) : (
                    <span className="formula-result" style={{ opacity: 0.55 }}>
                      ?
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Practice Box */}
          <form className="handcalc-practice" onSubmit={handleCheck}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <strong style={{ fontSize: 13, color: 'var(--accent-strong)' }}>
                {isTr ? 'Kendin Hesapla (El Hesabı Pratiği)' : 'Solve by Hand (Self-Check)'}
              </strong>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                {isTr
                  ? `Kabul toleransı: ±%${sheet.practice.tolerancePct}`
                  : `Tolerance: ±${sheet.practice.tolerancePct}%`}
              </span>
            </div>

            <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
              {isTr ? sheet.practice.promptTr : sheet.practice.promptEn}
            </div>

            <div className="handcalc-input-row">
              <div className="handcalc-input-wrap">
                <input
                  type="text"
                  inputMode="decimal"
                  className="handcalc-input mono"
                  placeholder={isTr ? 'Sonucu yazın (örn. 1.50)' : 'Enter value (e.g. 1.50)'}
                  value={answerText}
                  onChange={(e) => {
                    setAnswerText(e.target.value);
                    if (feedback !== 'idle') setFeedback('idle');
                  }}
                />
                {sheet.practice.unit !== '-' && (
                  <span className="handcalc-unit mono">{sheet.practice.unit}</span>
                )}
              </div>

              <button type="submit" className="btn btn-sm btn-primary">
                {isTr ? 'Kontrol Et' : 'Check'}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowHint((h) => !h)}
              >
                <HelpCircle size={13} />
                {isTr ? 'İpucu' : 'Hint'}
              </button>
              {feedback === 'fail' && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowExact((s) => !s)}
                >
                  {isTr ? 'Doğru Sonucu Gör' : 'Reveal Answer'}
                </button>
              )}
            </div>

            {showHint && (
              <div className="why-box">
                <strong>{isTr ? 'İpucu: ' : 'Hint: '}</strong>
                {isTr ? sheet.practice.hintTr : sheet.practice.hintEn}
              </div>
            )}

            {feedback === 'pass' && (
              <div className="handcalc-feedback pass">
                <CheckCircle2 size={16} />
                <span>
                  {isTr
                    ? `Doğru! Hesabınız ±%${sheet.practice.tolerancePct} tolerans içinde (Tam değer: ${sheet.practice.expectedValue.toFixed(3)} ${sheet.practice.unit === '-' ? '' : sheet.practice.unit}).`
                    : `Correct! Within ±${sheet.practice.tolerancePct}% tolerance (Exact: ${sheet.practice.expectedValue.toFixed(3)} ${sheet.practice.unit === '-' ? '' : sheet.practice.unit}).`}
                </span>
              </div>
            )}

            {feedback === 'fail' && (
              <div className="handcalc-feedback fail">
                <XCircle size={16} />
                <span>
                  {errPct === null
                    ? isTr
                      ? 'Lütfen geçerli bir sayısal değer giriniz.'
                      : 'Please enter a valid numeric value.'
                    : isTr
                      ? `Yaklaşık %${errPct.toFixed(1)} sapma var. Birimleri (m / mm, kN / N) ve ara adımları kontrol edip tekrar deneyin.`
                      : `Off by ~${errPct.toFixed(1)}%. Double-check units and intermediate steps, then try again.`}
                </span>
              </div>
            )}

            {showExact && feedback === 'fail' && (
              <div className="why-box mono">
                {isTr ? 'Beklenen Değer: ' : 'Expected Value: '}
                <strong>
                  {sheet.practice.expectedValue.toFixed(3)}{' '}
                  {sheet.practice.unit === '-' ? '' : sheet.practice.unit}
                </strong>
              </div>
            )}
          </form>
        </div>
      )}
    </section>
  );
};
