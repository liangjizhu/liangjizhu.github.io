import { useEffect, useRef } from 'react';

const SCALE = 2; // CSS pixels in a pixel of the drawing
const HEIGHT = 96;

// The staircase of tiers above the League of Legends text. It is decoration:
// the text below says the same.
export default function Ladder({ tier }) {
  const view = useRef(null);

  useEffect(() => {
    let art = null;
    const draw = () => {
      const w = Math.floor(view.current.clientWidth / SCALE);
      if (!art || !w) return;
      Object.assign(view.current, { width: w, height: HEIGHT });
      view.current.getContext('2d').drawImage(art.rankLadder(w, HEIGHT, tier), 0, 0);
    };
    const watch = new ResizeObserver(draw);
    watch.observe(view.current);
    import('../lib/world/art').then((m) => {
      art = m;
      if (view.current) draw();
    });
    return () => watch.disconnect();
  }, [tier]);

  return <canvas ref={view} className="ladder" height={HEIGHT} style={{ height: HEIGHT * SCALE }} aria-hidden="true" />;
}
