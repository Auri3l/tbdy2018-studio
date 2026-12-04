import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, AlertTriangle, ListChecks } from 'lucide-react';
import { TEACHING_GUIDES } from '../data/teachingGuides';
import type { Lang } from '../i18n/translations';

interface TeachingBriefCardProps {
  step: number;
  lang: Lang;
}

export const TeachingBriefCard: React.FC<TeachingBriefCardProps> = ({ step, lang }) => {
  const [open, setOpen] = useState(false);
  const guide = TEACHING_GUIDES[step];
  if (!guide) return null;

  const isTr = lang === 'tr';
  const concept = isTr ? guide.conceptTr : guide.conceptEn;
  const workflow = isTr ? guide.workflowTr : guide.workflowEn;
  const pitfalls = isTr ? guide.pitfallsTr : guide.pitfallsEn;

  return (
    <div
      className="card"
      style={{
        background: 'var(--bg-elevated)',
        borderLeft: '3px solid var(--cyan)',
        padding: '12px 15px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          gap: 8,
        }}
        onClick={() => setOpen((o) => !o)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 16, color: 'var(--text-heading)' }}>
          <BookOpen size={15} color="var(--cyan)" />
          <span>{isTr ? 'Mühendislik Öğrenme Rehberi — Ne, Neden, Nasıl?' : 'Engineering Teaching Guide — Concept, Workflow & Pitfalls'}</span>
        </div>
        <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5 }}>
          {open ? (isTr ? 'Gizle' : 'Hide') : (isTr ? 'Göster' : 'Show')}
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </span>
      </div>

      {open && (
        <div className="grid-3" style={{ marginTop: 10, gap: 12 }}>
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 3,
              padding: '10px 12px',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', color: 'var(--cyan)', marginBottom: 5, textTransform: 'uppercase' }}>
              {isTr ? 'Temel Mantık' : 'Core Concept'}
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.52 }}>
              {concept}
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 3,
              padding: '10px 12px',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', color: 'var(--accent-strong)', marginBottom: 5, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4 }}>
              <ListChecks size={12} /> {isTr ? 'Uygulama Akışı' : 'Step-by-Step Workflow'}
            </div>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {workflow.map((w, i) => (
                <li key={i} style={{ marginBottom: 3 }}>{w}</li>
              ))}
            </ul>
          </div>

          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 3,
              padding: '10px 12px',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', color: 'var(--warn)', marginBottom: 5, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4 }}>
              <AlertTriangle size={12} /> {isTr ? 'Saha & Proje Tuzakları' : 'Common Traps'}
            </div>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {pitfalls.map((p, i) => (
                <li key={i} style={{ marginBottom: 3 }}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
