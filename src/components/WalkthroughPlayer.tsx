import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { WalkthroughScene } from '../data/walkthroughScenes';
import type { Lang } from '../i18n/translations';
import { PHASES_META } from '../i18n/translations';

interface WalkthroughPlayerProps {
  open: boolean;
  scenes: WalkthroughScene[];
  sceneIndex: number;
  onSceneChange: (idx: number) => void;
  onNavigateStep: (step: number) => void;
  onClose: () => void;
  lang: Lang;
}

const SPEEDS = [0.85, 1.0, 1.25, 1.5] as const;

export const WalkthroughPlayer: React.FC<WalkthroughPlayerProps> = ({
  open,
  scenes,
  sceneIndex,
  onSceneChange,
  onNavigateStep,
  onClose,
  lang,
}) => {
  const isTr = lang === 'tr';
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1.0);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [progress, setProgress] = useState<number>(0);

  const playTokenRef = useRef(0);
  const scene = scenes[sceneIndex] ?? scenes[0];

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore speech synthesis errors
      }
    }
  };

  // Start playing automatically whenever player opens
  useEffect(() => {
    if (open) {
      setPlaying(true);
      setProgress(0);
    } else {
      playTokenRef.current += 1;
      stopSpeech();
      document
        .querySelectorAll('.tour-spotlight')
        .forEach((el) => el.classList.remove('tour-spotlight'));
    }
    return () => {
      playTokenRef.current += 1;
      stopSpeech();
      document
        .querySelectorAll('.tour-spotlight')
        .forEach((el) => el.classList.remove('tour-spotlight'));
    };
  }, [open]);

  // Navigate to step & apply spotlight
  useEffect(() => {
    if (!open || !scene) return;
    onNavigateStep(scene.step);
    setProgress(0);

    const timer = window.setTimeout(() => {
      document
        .querySelectorAll('.tour-spotlight')
        .forEach((el) => el.classList.remove('tour-spotlight'));
      const el = document.querySelector(`[data-tour="${scene.target}"]`);
      if (el) {
        el.classList.add('tour-spotlight');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 140);

    return () => window.clearTimeout(timer);
  }, [open, sceneIndex, scene?.step, scene?.target]);

  // Timer + Web Speech narration
  useEffect(() => {
    if (!open || !scene) return;
    playTokenRef.current += 1;
    const token = playTokenRef.current;
    stopSpeech();

    if (!playing) return;

    let speechEnded = false;
    const effectiveSec = Math.max(4, scene.durationSec / speed);

    if (voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const text = isTr ? scene.narrationTr : scene.narrationEn;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = isTr ? 'tr-TR' : 'en-US';
        utter.rate = speed;

        const voices = window.speechSynthesis.getVoices();
        const prefix = isTr ? 'tr' : 'en';
        const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
        if (match) utter.voice = match;

        utter.onend = () => {
          if (playTokenRef.current !== token) return;
          speechEnded = true;
          if (sceneIndex < scenes.length - 1) {
            onSceneChange(sceneIndex + 1);
          } else {
            setPlaying(false);
            setProgress(100);
          }
        };

        window.speechSynthesis.speak(utter);
      } catch {
        // Fallback silently to timer progression
      }
    }

    const startMs = Date.now();
    const interval = window.setInterval(() => {
      if (playTokenRef.current !== token) return;
      const elapsedSec = (Date.now() - startMs) / 1000;
      const pct = Math.min(100, (elapsedSec / effectiveSec) * 100);
      setProgress(pct);

      const waitExtra = voiceEnabled ? 2.5 : 0;
      if (!speechEnded && elapsedSec >= effectiveSec + waitExtra) {
        window.clearInterval(interval);
        if (sceneIndex < scenes.length - 1) {
          onSceneChange(sceneIndex + 1);
        } else {
          setPlaying(false);
          setProgress(100);
        }
      }
    }, 100);

    return () => {
      window.clearInterval(interval);
      if (playTokenRef.current === token) {
        playTokenRef.current += 1;
        stopSpeech();
      }
    };
  }, [open, playing, sceneIndex, speed, voiceEnabled, lang]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'ArrowRight' && sceneIndex < scenes.length - 1) {
        onSceneChange(sceneIndex + 1);
      } else if (e.key === 'ArrowLeft' && sceneIndex > 0) {
        onSceneChange(sceneIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, sceneIndex, scenes.length, onClose, onSceneChange]);

  if (!open || !scene) return null;

  const phaseMeta = PHASES_META.find((p) => p.id === scene.phase);

  return (
    <aside
      className="walkthrough-dock no-print"
      role="region"
      aria-label={isTr ? 'Video Gibi Anlatım Oynatıcısı' : 'Guided Walkthrough Player'}
    >
      <div className="walkthrough-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className={`live-dot ${playing ? 'playing' : ''}`} />
          <span className="badge badge-clause">
            {isTr
              ? `Sahne ${sceneIndex + 1} / ${scenes.length}`
              : `Scene ${sceneIndex + 1} / ${scenes.length}`}
          </span>
          {phaseMeta && (
            <span style={{ fontSize: 11, color: 'var(--accent-strong)', fontWeight: 700 }}>
              {isTr ? phaseMeta.titleTr : phaseMeta.titleEn}
            </span>
          )}
          <strong style={{ fontSize: 13.5, color: 'var(--text-primary)' }}>
            {isTr ? scene.titleTr : scene.titleEn}
          </strong>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          onClick={onClose}
          title={isTr ? 'Ders Modunu Kapat (Esc)' : 'Close Walkthrough (Esc)'}
        >
          <X size={14} /> {isTr ? 'Kapat' : 'Close'}
        </button>
      </div>

      {/* Live Subtitle / Narrator Script */}
      <div className="walkthrough-subtitle">
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--text-primary)' }}>
          {isTr ? scene.narrationTr : scene.narrationEn}
        </p>
        <div className="walkthrough-takeaway">
          <strong>{isTr ? 'Anahtar Nokta: ' : 'Key Takeaway: '}</strong>
          {isTr ? scene.keyTakeawayTr : scene.keyTakeawayEn}
        </div>
      </div>

      {/* Interactive Scrubber */}
      <div className="walkthrough-scrubber" aria-label="Scene Timeline">
        {scenes.map((sc, idx) => {
          const isCurrent = idx === sceneIndex;
          const isPast = idx < sceneIndex;
          return (
            <button
              key={sc.id}
              type="button"
              className={`scrubber-seg ${isCurrent ? 'current' : isPast ? 'past' : ''}`}
              title={`${idx + 1}. ${isTr ? sc.titleTr : sc.titleEn}`}
              onClick={() => onSceneChange(idx)}
            >
              {isCurrent && (
                <span className="scrubber-fill" style={{ width: `${progress}%` }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="walkthrough-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="btn btn-sm"
            disabled={sceneIndex === 0}
            onClick={() => onSceneChange(Math.max(0, sceneIndex - 1))}
          >
            <ChevronLeft size={14} /> {isTr ? 'Önceki' : 'Prev'}
          </button>

          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? (isTr ? 'Duraklat' : 'Pause') : isTr ? 'Oynat' : 'Play'}
          </button>

          <button
            type="button"
            className="btn btn-sm"
            disabled={sceneIndex >= scenes.length - 1}
            onClick={() => onSceneChange(Math.min(scenes.length - 1, sceneIndex + 1))}
          >
            {isTr ? 'Sonraki' : 'Next'} <ChevronRight size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <div className="speed-group">
            {SPEEDS.map((sp) => (
              <button
                key={sp}
                type="button"
                className={`speed-pill ${speed === sp ? 'active' : ''}`}
                onClick={() => setSpeed(sp)}
              >
                {sp}×
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`btn btn-sm ${voiceEnabled ? 'btn-primary' : ''}`}
            onClick={() => setVoiceEnabled((v) => !v)}
            title={isTr ? 'Sesli Anlatımı Aç/Kapat' : 'Toggle Voice Narration'}
          >
            {voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {voiceEnabled
              ? isTr
                ? 'Ses Açık'
                : 'Voice On'
              : isTr
                ? 'Sessiz'
                : 'Muted'}
          </button>
        </div>
      </div>
    </aside>
  );
};
