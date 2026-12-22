import { useEffect, useRef } from 'react';

const TOP = 990;
const BOTTOM = -617;

// Shows how high above, or how deep below, the sea the reader is.
// Sections carry their height in `data-alt`; heights in between are interpolated.
export default function Altitude() {
  const text = useRef(null);
  const mark = useRef(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      const stops = Array.from(document.querySelectorAll('[data-alt]')).map((el) => ({
        y: el.getBoundingClientRect().top - line,
        alt: Number(el.dataset.alt),
      }));
      if (!stops.length || !text.current) return;
      const end = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      let alt = stops[0].alt;
      for (let i = 0; i < stops.length; i++) {
        const a = stops[i];
        const b = stops[i + 1];
        // Start from the exact top of the page and finish at its exact end.
        const ay = i === 0 ? -window.scrollY : a.y;
        const by = b ? Math.min(b.y, i + 1 === stops.length - 1 ? end : Infinity) : null;
        if (by === null) {
          if (ay <= 0) alt = a.alt;
        } else if (ay <= 0 && by > 0) {
          alt = a.alt + ((b.alt - a.alt) * -ay) / (by - ay);
          break;
        }
      }
      const shown = Math.round(alt);
      text.current.textContent = `${shown < 0 ? '−' : ''}${Math.abs(shown)} m`;
      mark.current.style.transform = `translateY(${((TOP - alt) / (TOP - BOTTOM)) * 100}%)`;
      const sea = document.querySelector('.sea');
      const under = sea && sea.getBoundingClientRect().top < 36;
      document.documentElement.classList.toggle('underwater', Boolean(under));
      document.documentElement.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.5);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      document.documentElement.classList.remove('underwater', 'scrolled');
    };
  }, []);

  const sea = ((TOP - 0) / (TOP - BOTTOM)) * 100;
  return (
    <span className="altitude" aria-hidden="true">
      <span className="gauge">
        <span className="gauge-sea" style={{ top: `${sea}%` }} />
        <span className="gauge-mark" ref={mark}>
          <i />
        </span>
      </span>
      <span ref={text}>990 m</span>
    </span>
  );
}
