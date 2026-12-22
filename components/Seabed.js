import { useEffect, useRef, useState } from 'react';
import { useHome, useLanguage } from '../lib/i18n';
import { startSeabed } from '../lib/seabedScene';
import { formatNumber } from '../lib/format';
import Slider from './Slider';
import GraphicsNote from './GraphicsNote';

const START = 0.14;

export default function Seabed() {
  const home = useHome();
  const { locale } = useLanguage();
  const canvas = useRef(null);
  const sonar = useRef(null);
  const murk = useRef(START);
  const scene = useRef(null);
  const [live, setLive] = useState(false);
  const [plain, setPlain] = useState(false); // draw without WebGL, because it stopped or was too slow
  const [noCard, setNoCard] = useState(false); // the browser does not use the graphics card
  const [r, setReading] = useState(null);

  useEffect(() => {
    // Load the scene shortly before it scrolls into view.
    let gone = false;
    const retry = () => {
      if (gone || plain) return;
      setLive(false);
      setPlain(true);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        startSeabed({
          canvas: canvas.current,
          sonar: sonar.current,
          plain,
          getMurk: () => murk.current,
          onReading: setReading,
          onLost: retry,
        })
          .then((s) => {
            if (!s) return;
            if (gone) s.stop();
            else {
              scene.current = s;
              setNoCard(s.plain && !plain);
              setLive(true);
            }
          })
          .catch((err) => {
            console.warn('The seabed scene could not start.', err);
            retry();
          });
      },
      { rootMargin: '900px 0px' }
    );
    observer.observe(canvas.current);
    return () => {
      gone = true;
      observer.disconnect();
      if (scene.current) scene.current.stop();
      scene.current = null;
    };
  }, [plain]);

  const m = (v) => `${formatNumber(v, locale, 1)} m`;

  return (
    <div className={`seabed${live ? ' is-live' : ''}`}>
      <div className="picture">
        <img src="/scene/seabed.webp" alt="" loading="lazy" />
        <canvas key={plain ? 'plain' : 'scene'} ref={canvas} tabIndex={live ? 0 : -1} role="img" aria-label={home.sea.label} />
      </div>
      <div className="wrap seabed-hud">
        <figure className="sonar">
          <canvas ref={sonar} aria-hidden="true" />
          <figcaption>{home.sea.sonar}</figcaption>
        </figure>
        <div className="panel">
          <Slider
            id="water"
            label={home.sea.water}
            from={home.sea.clear}
            to={home.sea.murky}
            defaultValue={START * 100}
            onInput={(v) => {
              murk.current = v;
              if (scene.current) scene.current.poke();
            }}
          />
          <dl className="readings">
            {[
              [home.sea.camera, r && m(r.sight)],
              [home.sea.sonarSees, r && m(r.range)],
              [home.sea.depth, r && m(r.depth)],
              [home.sea.altitude, r && m(r.altitude)],
            ].map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value || '–'}</dd>
              </div>
            ))}
          </dl>
          {noCard && <GraphicsNote />}
        </div>
        <p className="steer">
          <span className="for-mouse">{home.sea.steer}</span>
          <span className="for-touch">{home.sea.steerTouch}</span>
        </p>
      </div>
    </div>
  );
}
