import { useEffect, useRef } from 'react';

const SCALE = 2; // CSS pixels in a pixel of the drawing

// A small drawing from lib/world/art.js outside the world. Decoration only:
// the text next to it says what it is.
export default function Pixel({ name, size }) {
  const view = useRef(null);

  useEffect(() => {
    let on = true;
    import('../lib/world/art').then((art) => {
      if (!on || !view.current) return;
      const image = art[name](...size);
      Object.assign(view.current, { width: image.width, height: image.height });
      Object.assign(view.current.style, { width: `${image.width * SCALE}px`, height: `${image.height * SCALE}px` });
      view.current.getContext('2d').drawImage(image, 0, 0);
    });
    return () => {
      on = false;
    };
  }, [name, size]);

  return <canvas ref={view} className="pixel" width="1" height="1" aria-hidden="true" />;
}
