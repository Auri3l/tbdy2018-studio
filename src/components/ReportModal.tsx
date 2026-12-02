import React, { useEffect } from 'react';
import { Printer, X, ArrowUpRight } from 'lucide-react';
import type { TbdyCalculationResult } from '../engine';
import type { Lang } from '../i18n/translations';
import { UI_TEXT } from '../i18n/translations';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  result: TbdyCalculationResult;
  masteredCount?: number;
  onJumpStep: (step: number) => void;
  lang: Lang;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  open,
  onClose,
  result,
  masteredCount = 0,
  onJumpStep,
  lang,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const t = UI_TEXT[lang];
  const isTr = lang === 'tr';

  const passCount = result.allChecks.filter((c) => c.status === 'pass').length;
  const warnCount = result.allChecks.filter((c) => c.status === 'warn').length;
  const failCount = result.allChecks.filter((c) => c.status === 'fail').length;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 14,
            paddingBottom: 10,
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>{t.auditTitle}</h2>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
              {result.location.name} · {isTr ? 'Zemin' : 'Soil'} {result.input.soilClass} · DTS{' '}
              {result.classification.dts} · BYS {result.classification.bys} ·{' '}
              {result.classification.system.id} (R={result.classification.system.R}, D=
              {result.classification.system.D}) · {result.input.concreteGrade}/{result.input.rebarGrade} ·{' '}
              {isTr ? `Ustalık: ${masteredCount}/16` : `Mastery: ${masteredCount}/16`}
            </div>
          </div>
          <div className="no-print" style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>
              <Printer size={14} /> {t.printReport}
            </button>
            <button type="button" className="btn btn-sm" onClick={onClose}>
              <X size={14} /> {t.close}
            </button>
          </div>
        </div>

        <div className="grid-4" style={{ marginBottom: 16 }}>
          <div className="kpi-tile">
            <div className="kpi-label">{isTr ? 'Uygun (PASS)' : 'Passing'}</div>
            <div className="kpi-value" style={{ color: 'var(--pass)' }}>
              {passCount}
            </div>
          </div>
          <div className="kpi-tile">
            <div className="kpi-label">{isTr ? 'Uyarı (WARN)' : 'Warnings'}</div>
            <div className="kpi-value" style={{ color: 'var(--warn)' }}>
              {warnCount}
            </div>
          </div>
          <div className="kpi-tile">
            <div className="kpi-label">{isTr ? 'Yetersiz (FAIL)' : 'Failing'}</div>
            <div className="kpi-value" style={{ color: 'var(--fail)' }}>
              {failCount}
            </div>
          </div>
          <div className="kpi-tile">
            <div className="kpi-label">VtE (X / Y)</div>
            <div className="kpi-value" style={{ fontSize: 15 }}>
              {result.seismicX.vte.toFixed(0)} / {result.seismicY.vte.toFixed(0)} kN
            </div>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>{isTr ? 'Adım' : 'Step'}</th>
              <th>{isTr ? 'Madde' : 'Clause'}</th>
              <th>{isTr ? 'Kontrol' : 'Verification Item'}</th>
              <th>{isTr ? 'Hesaplanan' : 'Actual'}</th>
              <th>{isTr ? 'Sınır' : 'Limit'}</th>
              <th>{isTr ? 'Durum' : 'Status'}</th>
              <th className="no-print"></th>
            </tr>
          </thead>
          <tbody>
            {result.allChecks.map((chk) => (
              <tr key={chk.id}>
                <td className="mono">{chk.step}</td>
                <td>
                  <span className="badge badge-clause">
                    {isTr ? (chk.clauseTr ?? chk.clause) : chk.clause}
                  </span>
                </td>
                <td>{isTr ? chk.titleTr : chk.titleEn}</td>
                <td className="mono">{isTr ? (chk.actualTr ?? chk.actual) : chk.actual}</td>
                <td className="mono">{isTr ? (chk.limitTr ?? chk.limit) : chk.limit}</td>
                <td>
                  <span className={`badge badge-${chk.status}`}>
                    {chk.status === 'pass' ? t.pass : chk.status === 'warn' ? t.warn : t.fail}
                  </span>
                </td>
                <td className="no-print">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      onJumpStep(chk.step);
                      onClose();
                    }}
                  >
                    <ArrowUpRight size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
