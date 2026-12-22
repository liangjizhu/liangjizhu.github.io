import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useHome, useLanguage } from '../lib/i18n';
import { develop } from '../lib/world/lens';
import { describe } from '../lib/world/things';
import Facts from './Facts';
import Gear, { lensesOf, Viewfinder } from './Gear';
import Ladder from './Ladder';
import hobbies from '../content/hobbies';
import words from '../content/world';
import site from '../content/site';

const STORE = 'ljz.found';
const UNCOUNTED = /^(photos:|study$)/;
const [WIDEST] = lensesOf(hobbies.flatMap((h) => h.gear || []));
const KEYS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  ArrowDown: 'down',
  KeyS: 'down',
};
// An old one. It calls the drone before every place has been found.
const CODE = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight KeyB KeyA';
// These also scroll the page, so they only steer once the visitor is playing.
const SCROLLS = ['ArrowUp', 'ArrowDown', 'Space'];

const icons = {
  left: 'M11 3 5 9l6 6',
  right: 'm7 3 6 6-6 6',
  jump: 'm3 11 6-6 6 6',
  down: 'm3 7 6 6 6-6',
};

function Hold({ name, label, onHold, className = '' }) {
  const set = (on) => (e) => {
    e.preventDefault();
    if (on) e.currentTarget.setPointerCapture(e.pointerId);
    onHold(name, on);
  };
  return (
    <button
      type="button"
      className={`pad ${className}`}
      aria-label={label}
      tabIndex={-1}
      onPointerDown={set(true)}
      onPointerUp={set(false)}
      onPointerCancel={set(false)}
      onLostPointerCapture={() => onHold(name, false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg viewBox="0 0 18 18" aria-hidden="true">
        <path d={icons[name]} />
      </svg>
    </button>
  );
}

const isLocal = (href) => href.startsWith('/') && !href.endsWith('.pdf');

export default function World({ posts, writeups, jobs, photos }) {
  const { locale } = useLanguage();
  const home = useHome();
  const w = words[locale];
  const section = useRef(null);
  const view = useRef(null);
  const sign = useRef(null);
  const title = useRef(null);
  const depth = useRef(null);
  const dialog = useRef(null);
  const engine = useRef(null);
  const playing = useRef(false);
  const found = useRef(new Set());
  const say = useRef(w);
  const [ready, setReady] = useState(false);
  const [city, setCity] = useState('wenxi');
  const [near, setNear] = useState(null);
  const [plank, setPlank] = useState(false);
  const [moved, setMoved] = useState(false);
  const [count, setCount] = useState(0);
  const [all, setAll] = useState(0);
  const [last, setLast] = useState(null); // the place that completed the set
  const [opened, setOpened] = useState(null);
  const [shot, setShot] = useState(null);
  const [lens, setLens] = useState(WIDEST);
  const [flash, setFlash] = useState(false);
  const [night, setNight] = useState(false);
  say.current = w;

  const info = useCallback(
    (id) => describe(id, { locale, words: w, home, posts, writeups, jobs, photos }),
    [locale, w, home, posts, writeups, jobs, photos]
  );

  const open = useCallback((id) => {
    if (!UNCOUNTED.test(id) && !found.current.has(id)) {
      found.current.add(id);
      setCount(found.current.size);
      setLast(id);
      try {
        window.localStorage.setItem(STORE, JSON.stringify([...found.current]));
      } catch (_) {}
    }
    engine.current.markFound(id);
    engine.current.pause(true);
    setOpened(id);
  }, []);

  useEffect(() => {
    let gone = false;
    let atPlank = false;
    let hasMoved = false;
    import('../lib/world/engine')
      .then(({ startWorld, allThings }) => {
        try {
          const saved = JSON.parse(window.localStorage.getItem(STORE) || '[]');
          found.current = new Set(saved.filter((id) => allThings.includes(id)));
        } catch (_) {}
        setAll(allThings.length);
        setCount(found.current.size);
        return startWorld({
          canvas: view.current,
          startCity: 'wenxi',
          found: found.current,
          boards: photos.map((p) => p.slug),
          onNear: setNear,
          onOpen: open,
          onCity: setCity,
          onNight: setNight,
          escort: found.current.size === allThings.length,
          onReady: () => !gone && setReady(true),
          onTick: ({ label, away, sky, depth: m, plank: p }) => {
            if (gone) return;
            if (label && sign.current) {
              const half = sign.current.offsetWidth / 2 + 8;
              const x = Math.max(half, Math.min(view.current.clientWidth - half, label[0]));
              sign.current.style.transform = `translate(${Math.round(x)}px, ${Math.round(Math.max(110, label[1]))}px) translate(-50%, -100%)`;
            }
            const far = Math.hypot(away[0], away[1] * 3); // up and down it would run into the buttons
            if (title.current) {
              title.current.style.setProperty('--sky', `${Math.round(sky)}px`);
              title.current.style.transform = `translate(${Math.round(away[0])}px, ${Math.round(away[1])}px)`;
              title.current.style.opacity = Math.max(0, 1 - far / Math.max(240, view.current.clientWidth * 0.3));
            }
            if (!hasMoved && far > 40) {
              hasMoved = true;
              setMoved(true);
            }
            if (depth.current) depth.current.textContent = m == null ? '' : say.current.depth(m);
            if (p !== atPlank) {
              atPlank = p;
              setPlank(p);
            }
          },
        });
      })
      .then((e) => {
        if (gone) e.stop();
        else {
          engine.current = e;
          view.current.world = e; // reachable from the console, for trying things out
        }
      })
      .catch((err) => console.warn('The world could not start.', err));
    return () => {
      gone = true;
      if (engine.current) engine.current.stop();
      engine.current = null;
    };
  }, [open, photos]);

  // Keyboard. The world only listens while it is on screen and nothing else has the focus.
  useEffect(() => {
    const listening = (e) => {
      if (!engine.current || e.ctrlKey || e.metaKey || e.altKey || dialog.current.open) return false;
      const on = document.activeElement;
      if (on && on !== document.body && !section.current.contains(on)) return false;
      const box = section.current.getBoundingClientRect();
      const seen = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0);
      return seen > box.height * 0.5;
    };
    let typed = [];
    const down = (e) => {
      if (e.code === 'Escape') playing.current = false;
      if (!e.repeat && listening(e)) {
        typed = [...typed, e.code].slice(-10);
        if (typed.join(' ') === CODE) engine.current.follow();
        if (e.code === 'KeyN') engine.current.toggleNight();
      }
      const name = KEYS[e.code];
      const use = e.code === 'KeyE' || (e.code === 'Enter' && document.activeElement === view.current);
      if ((!name && !use) || !listening(e)) return;
      const onButton = document.activeElement && document.activeElement.closest('a, button');
      if (SCROLLS.includes(e.code) && (!playing.current || (e.code === 'Space' && onButton))) return;
      e.preventDefault();
      playing.current = true;
      if (name) engine.current.press(name, true);
      else if (!e.repeat) engine.current.use();
    };
    const up = (e) => {
      if (KEYS[e.code] && engine.current) engine.current.press(KEYS[e.code], false);
    };
    const drop = () => engine.current && engine.current.release();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', drop);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', drop);
    };
  }, []);

  useEffect(() => {
    if (!opened || dialog.current.open) return;
    setShot(opened === 'camera' ? engine.current.shot() : null);
    dialog.current.showModal();
    dialog.current.scrollTop = 0; // the first button takes the focus, and may be far down
  }, [opened]);

  const closed = () => {
    setOpened(null);
    if (engine.current) {
      engine.current.pause(false);
      if (all > 0 && count === all) engine.current.follow();
    }
    if (playing.current) view.current.focus({ preventScroll: true });
  };
  const hold = useCallback((name, on) => engine.current && engine.current.press(name, on), []);
  const go = (id) => {
    if (!engine.current) return;
    engine.current.go(id);
    playing.current = true;
    view.current.focus({ preventScroll: true });
  };
  const photo = async () => {
    if (dialog.current.open) dialog.current.close();
    const print = document.createElement('canvas');
    develop(engine.current.shot(), lens, flash, print);
    const blob = await new Promise((done) => print.toBlob(done, 'image/png'));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `liangjizhu-${city}-${lens.mm}mm.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const cities = Object.keys(home.places);
  const panel = useMemo(() => opened && info(opened), [opened, info]);
  const signText = near && (near.gate ? w.to(home.places[near.gate]) : info(near.id).title);
  const hasCamera = count > 0 && found.current.has('camera');

  return (
    <section className={`world${ready ? ' is-live' : ''}${night ? ' is-night' : ''}`} ref={section} aria-label={home.placesTitle}>
      <img className="world-still" src="/world/still.webp" alt="" />
      <canvas
        ref={view}
        tabIndex={0}
        role="img"
        aria-label={w.label}
        onPointerDown={() => {
          playing.current = true;
        }}
      />

      <div className="world-title" ref={title} key={city}>
        <h1 className={city === 'wenxi' ? undefined : 'off'}>{locale === 'zh' ? site.nameZh : site.name}</h1>
        {city === 'wenxi' ? (
          <p className="lead">{home.lead}</p>
        ) : (
          <>
            <p className="world-city">{home.places[city]}</p>
            <p className="lead">{w.about[city]}</p>
          </>
        )}
      </div>

      <div className="world-bar">
        <div className="tabs" role="group" aria-label={w.cities}>
          {cities.map((id) => (
            <button key={id} type="button" aria-pressed={id === city} onClick={() => go(id)}>
              {home.places[id]}
            </button>
          ))}
        </div>
        <p className="world-count" aria-live="polite">
          {all > 0 && w.found(count, all)}
        </p>
        {hasCamera && (
          <button type="button" className="tool" onClick={photo}>
            {w.photo}
          </button>
        )}
        <p className="world-depth" ref={depth} aria-hidden="true" />
      </div>

      <button
        type="button"
        className="sign"
        ref={sign}
        hidden={!near || Boolean(opened)}
        onClick={() => engine.current.use()}
      >
        {signText}
        <kbd aria-hidden="true">E</kbd>
      </button>

      <div className="pads">
        <Hold name="left" label={w.left} onHold={hold} />
        <Hold name="right" label={w.right} onHold={hold} />
        <span />
        {plank && <Hold name="down" label={w.down} onHold={hold} />}
        <Hold name="jump" label={w.jump} onHold={hold} />
      </div>

      <div className="world-foot">
        <p className={moved ? 'hint off' : 'hint'}>
          <span className="for-mouse">{w.keys}</span>
          <span className="for-touch">{w.touch}</span>
        </p>
        <Link href="/cv" className="plain to-cv">
          {home.readCv}
        </Link>
        <a href="#work" className="plain">
          {w.plain}
        </a>
      </div>

      <dialog
        ref={dialog}
        className={panel && panel.gear ? 'card is-wide' : 'card'}
        aria-labelledby="card-title"
        onClose={closed}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        {panel && panel.picture && <Ladder tier={panel.picture.tier} />}
        {panel && (
          <div className={panel.gear ? 'card-in card-bag' : 'card-in'}>
            {panel.gear && <Viewfinder shot={shot} lens={lens} flash={flash} />}
            <h2 id="card-title">{panel.title}</h2>
            {panel.note && <p className="card-note">{panel.note}</p>}
            {panel.images && (
              <div className="card-shots">
                {panel.images.map((src) => (
                  <img key={src} src={src} alt="" />
                ))}
              </div>
            )}
            {panel.text.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {count === all && opened === last && <p className="card-thanks">{w.foundAll(all)}</p>}
            {panel.facts && <Facts list={panel.facts} />}
            {panel.gear && (
              <Gear list={panel.gear} words={w} lens={lens} onLens={setLens} flash={flash} onFlash={setFlash} />
            )}
            <p className="actions">
              {panel.gear && (
                <button type="button" className="btn" onClick={photo}>
                  {w.photo}
                </button>
              )}
              {panel.links.map((l, i) => {
                const quiet = i > 0 || panel.gear ? 'btn btn-quiet' : 'btn';
                return isLocal(l.href) ? (
                  <Link key={l.href} href={l.href} className={quiet}>
                    {l.label}
                  </Link>
                ) : (
                  <a key={l.href} href={l.href} className={quiet} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                    {l.label}
                  </a>
                );
              })}
              <button type="button" className="btn btn-quiet" onClick={() => dialog.current.close()}>
                {w.close}
              </button>
            </p>
          </div>
        )}
      </dialog>
    </section>
  );
}
