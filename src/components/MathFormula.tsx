import React, { useMemo, useState } from 'react';
import katex from 'katex';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { CheckStatus } from '../engine';
import type { Lang } from '../i18n/translations';
import { UI_TEXT } from '../i18n/translations';

interface MathTexProps {
  tex: string;
  display?: boolean;
}

export const MathTex: React.FC<MathTexProps> = ({ tex, display = false }) => {
  const html = useMemo(() => {
    return katex.renderToString(tex, {
      displayMode: display,
      throwOnError: false,
      strict: false,
    });
  }, [tex, display]);

  return <span dangerouslySetInnerHTML={{ __html: html }} />;
};

interface FormulaCardProps {
  clause: string;
  title: string;
  symbolicTex: string;
  substitutedTex?: string;
  resultText: string;
  status?: CheckStatus;
  whyText?: string;
  lang: Lang;
}

export const FormulaCard: React.FC<FormulaCardProps> = ({
  clause,
  title,
  symbolicTex,
  substitutedTex,
  resultText,
  status,
  whyText,
  lang,
}) => {
  const [openWhy, setOpenWhy] = useState(false);
  const t = UI_TEXT[lang];

  return (
    <div className={`formula-card ${status ? `status-${status}` : ''}`}>
      <div className="formula-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-clause">{clause}</span>
          <span className="formula-title">{title}</span>
        </div>
        {status && (
          <span className={`badge badge-${status}`}>
            {status === 'pass' ? t.pass : status === 'warn' ? t.warn : t.fail}
          </span>
        )}
      </div>

      <div className="formula-body">
        <div className="formula-math">
          <div style={{ fontSize: 13.5 }}>
            <MathTex tex={symbolicTex} />
          </div>
          {substitutedTex && (
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              <MathTex tex={substitutedTex} />
            </div>
          )}
        </div>
        <div className="formula-result">{resultText}</div>
      </div>

      {whyText && (
        <>
          <button
            type="button"
            className="why-toggle"
            onClick={() => setOpenWhy((v) => !v)}
          >
            {openWhy ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            {t.whyMatters}
          </button>
          {openWhy && <div className="why-box">{whyText}</div>}
        </>
      )}
    </div>
  );
};
