import { useEffect, useRef } from 'react';
import { develop } from '../lib/world/lens';
import { pickLocalized, useLanguage } from '../lib/i18n';
import Pixel from './Pixel';

// Every lens that can be tried, with the camera it belongs to.
export const lensesOf = (gear) =>
  gear.flatMap(({ name: camera, sensor, lenses = [] }) => lenses.map((l) => ({ ...l, camera, sensor })));

// What the chosen lens sees. `shot` is the wide picture it is cut from.
export function Viewfinder({ shot, lens, flash }) {
  const view = useRef(null);
  useEffect(() => {
    if (shot) develop(shot, lens, flash, view.current);
  }, [shot, lens, flash]);

  return (
    <div className="finder">
      <canvas ref={view} width="1440" height="960" aria-hidden="true" />
      <p aria-live="polite">
        {lens.camera}, {lens.mm} mm
      </p>
    </div>
  );
}

// The cameras with their lenses, and what else is in the bag.
export default function Gear({ list, words, lens, onLens, flash, onFlash }) {
  const { locale } = useLanguage();
  const all = lensesOf(list);

  return (
    <div className="gear">
      {list.map(({ name, drawing, size, text, lenses }) => (
        <div key={name} role="group" aria-label={name}>
          <div className="gear-body">
            <Pixel name={drawing} size={size} />
            <p>
              <strong>{name}</strong>
              {pickLocalized(text, locale)}
            </p>
            {drawing === 'flash' && (
              <label className="chip">
                <input type="checkbox" checked={flash} onChange={(e) => onFlash(e.target.checked)} />
                {words.flash}
              </label>
            )}
          </div>
          {lenses && (
            <div className="lenses">
              {all
                .filter((l) => l.camera === name)
                .map((l) => (
                  <label key={l.name} className="chip">
                    <input type="radio" name="lens" checked={l.name === lens.name} onChange={() => onLens(l)} />
                    <Pixel name="lens" size={l.size} />
                    {l.name}
                  </label>
                ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
