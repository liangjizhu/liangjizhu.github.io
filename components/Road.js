import { useEffect, useRef, useState } from 'react';
import { useHome, useLanguage } from '../lib/i18n';
import { startRoad } from '../lib/roadScene';
import { formatNumber } from '../lib/format';
import Slider from './Slider';
import GraphicsNote from './GraphicsNote';

const START = 0.12;

// The head of the snow pole page: a winter road read by a small live detector.
export default function Road({ title, text }) {
  const home = useHome();
  const { locale } = useLanguage();
  const canvas = useRef(null);
  const overlay = useRef(null);
  const weather = useRef(START);
  const box = useRef(home.road.box);
  const scene = useRef(null);
  const [live, setLive] = useState(false);
  const [plain, setPlain] = useState(false); // draw without WebGL, because it stopped or was too slow
  const [noCard, setNoCard] = useState(false); // the browser does not use the graphics card
  const [reading, setReading] = useState(null);

  useEffect(() => {
    box.current = home.road.box;
    if (scene.current) scene.current.poke();
  }, [home]);

  useEffect(() => {
    let gone = false;
    const retry = () => {
      if (gone || plain) return;
      setLive(false);
      setPlain(true);
    };
    startRoad({
      canvas: canvas.current,
      overlay: overlay.current,
      plain,
      label: () => box.current,
      getWeather: () => weather.current,
      onCount: (n, all, sight) => setReading({ n, all, sight }),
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
        console.warn('The road scene could not start.', err);
        retry();
      });
    return () => {
      gone = true;
      if (scene.current) scene.current.stop();
      scene.current = null;
    };
  }, [plain]);

  // Two digits are enough for a distance you judge by eye.
  const round = (m) => (m > 1000 ? Math.round(m / 100) * 100 : m > 100 ? Math.round(m / 10) * 10 : m);

  return (
    <section className="road">
      <div className={`picture${live ? ' is-live' : ''}`} role="img" aria-label={home.road.label}>
        <picture>
          <source media="(max-width: 640px)" srcSet="/scene/road-small.webp" />
          <img src="/scene/road.webp" alt="" />
        </picture>
        <canvas key={plain ? 'plain' : 'scene'} ref={canvas} />
        <canvas ref={overlay} />
      </div>
      <div className="wrap road-text">
        <h1>{title}</h1>
        <p className="lead">{text}</p>
      </div>
      {live && (
        <div className="wrap road-panel">
          <div className="panel">
            <Slider
              id="weather"
              label={home.road.weather}
              from={home.road.clear}
              to={home.road.storm}
              defaultValue={START * 100}
              onInput={(v) => {
                weather.current = v;
                if (scene.current) scene.current.poke();
              }}
            />
            <p className="readout">
              <strong>{reading ? home.road.found(reading.n, reading.all) : '\u00a0'}</strong>
              <span>{reading ? home.road.sight(formatNumber(round(reading.sight), locale)) : '\u00a0'}</span>
            </p>
            {noCard && <GraphicsNote />}
          </div>
        </div>
      )}
    </section>
  );
}
