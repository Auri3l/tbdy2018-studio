import React, { useState } from 'react';
import { Camera, Eye, X, ZoomIn } from 'lucide-react';
import { FIELD_PHOTOS_BY_STEP } from '../data/fieldPhotos';
import type { FieldPhoto } from '../data/fieldPhotos';
import type { Lang } from '../i18n/translations';

interface FieldPhotoGalleryProps {
  step: number;
  lang: Lang;
}

export const FieldPhotoGallery: React.FC<FieldPhotoGalleryProps> = ({ step, lang }) => {
  const [lightbox, setLightbox] = useState<FieldPhoto | null>(null);
  const photos = FIELD_PHOTOS_BY_STEP[step] ?? [];
  if (photos.length === 0) return null;

  const isTr = lang === 'tr';
  const isSingle = photos.length === 1;

  return (
    <>
      <section className="field-photo-section" aria-label={isTr ? 'Sahadan Gerçek Fotoğraf' : 'Real Field Photograph'}>
        <div className="field-photo-section-head">
          <span className="field-photo-kicker">
            <Camera size={12} />
            {isTr ? 'SAHADAN GERÇEK UYGULAMA FOTOĞRAFI' : 'REAL FIELD & APPLICATION PHOTOGRAPH'}
          </span>
          <span className="field-photo-hint">
            {isTr ? 'Yakınlaştırmak için fotoğrafa tıklayın' : 'Click photograph to inspect full size'}
          </span>
        </div>

        <div className={isSingle ? 'field-photo-feature' : 'field-photo-grid'}>
          {photos.map((photo) => {
            const title = isTr ? photo.titleTr : photo.titleEn;
            const caption = isTr ? photo.captionTr : photo.captionEn;
            const observe = isTr ? photo.observeTr : photo.observeEn;

            return (
              <article
                key={photo.id}
                className={isSingle ? 'field-photo-row' : 'field-photo-card'}
              >
                <div className="field-photo-copy">
                  <div className="field-photo-meta-row">
                    <span className="badge badge-clause">{photo.clause}</span>
                  </div>
                  <h3 className="field-photo-title">{title}</h3>
                  <p className="field-photo-caption">{caption}</p>

                  <div className="field-photo-observe">
                    <div className="field-photo-observe-label">
                      <Eye size={12} />
                      {isTr ? 'Fotoğrafta Neye Bakmalı?' : 'What to Inspect in This Photo'}
                    </div>
                    <ul>
                      {observe.map((point, idx) => (
                        <li key={idx}>{point}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="field-photo-credit">{photo.credit}</div>
                </div>

                <button
                  type="button"
                  className="field-photo-media"
                  onClick={() => setLightbox(photo)}
                  title={isTr ? 'Tam ekran incele' : 'Inspect full size'}
                >
                  <img src={photo.src} alt={title} loading="lazy" />
                  <span className="field-photo-zoom-pill">
                    <ZoomIn size={13} />
                    {isTr ? 'Büyüt' : 'Zoom'}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {lightbox && (
        <div
          className="modal-backdrop"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label={isTr ? lightbox.titleTr : lightbox.titleEn}
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-head">
              <div>
                <div className="step-kicker">{lightbox.clause}</div>
                <h3 className="lightbox-title">
                  {isTr ? lightbox.titleTr : lightbox.titleEn}
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setLightbox(null)}
                aria-label={isTr ? 'Kapat' : 'Close'}
              >
                <X size={14} /> {isTr ? 'Kapat' : 'Close'}
              </button>
            </div>
            <div className="lightbox-img-wrap">
              <img
                src={lightbox.src}
                alt={isTr ? lightbox.titleTr : lightbox.titleEn}
              />
            </div>
            <p className="lightbox-caption">
              {isTr ? lightbox.captionTr : lightbox.captionEn}
            </p>
            <div className="field-photo-credit">{lightbox.credit}</div>
          </div>
        </div>
      )}
    </>
  );
};
