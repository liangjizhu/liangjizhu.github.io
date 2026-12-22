import { useEffect, useRef, useState } from 'react';
import { useHome, useLanguage } from '../lib/i18n';
import { photoSet, photoUrl, wording } from '../lib/photoUrl';

// Rows of photos. A click opens them one by one; without JavaScript it opens the file.
export default function Photos({ place, name, photos }) {
  const home = useHome();
  const { locale } = useLanguage();
  const viewer = useRef(null);
  const [open, setOpen] = useState(null);
  const n = photos.length;
  const shown = open == null ? null : photos[open];
  const caption = (p, i) => wording(p.caption, locale) || `${home.photosOf(name)}. ${home.photoLabel(i + 1, n)}`;
  const go = (step) => setOpen((i) => (i + step + n) % n);

  useEffect(() => {
    if (open != null && !viewer.current.open) viewer.current.showModal();
  }, [open]);

  return (
    <>
      <ul className="shots">
        {photos.map((p, i) => (
          <li key={p.id} style={{ '--shape': (p.w / p.h).toFixed(3), '--tone': p.tone }}>
            <a
              href={photoUrl(place, p, 1920)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                setOpen(i);
              }}
            >
              <img
                src={photoUrl(place, p, 480)}
                srcSet={photoSet(place, p)}
                sizes={`(max-width: 700px) 92vw, ${Math.round((p.w / p.h) * 24)}vw`}
                width={p.w}
                height={p.h}
                alt={caption(p, i)}
                loading="lazy"
                decoding="async"
              />
            </a>
          </li>
        ))}
      </ul>
      <dialog
        ref={viewer}
        className="viewer"
        aria-label={home.photosOf(name)}
        onClose={() => setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1);
          if (e.key === 'ArrowLeft') go(-1);
        }}
      >
        {shown && (
          <div className="viewer-in">
            <img key={shown.id} src={photoUrl(place, shown, 1920)} srcSet={photoSet(place, shown)} sizes="100vw" alt={caption(shown, open)} />
            <div className="viewer-bar">
              <p aria-live="polite">{caption(shown, open)}</p>
              {n > 1 && (
                <>
                  <button type="button" onClick={() => go(-1)}>
                    {home.previous}
                  </button>
                  <button type="button" onClick={() => go(1)}>
                    {home.next}
                  </button>
                </>
              )}
              <button type="button" onClick={() => viewer.current.close()}>
                {home.close}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
