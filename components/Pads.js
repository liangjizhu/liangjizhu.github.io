import { useEffect, useRef } from 'react';

const icons = {
  left: 'M11 3 5 9l6 6',
  right: 'm7 3 6 6-6 6',
  jump: 'm3 11 6-6 6 6',
  down: 'm3 7 6 6 6-6',
};
const SLACK = 26; // how far a thumb may drift off a button, in CSS pixels

const Pad = ({ name, label, off }) => (
  <button type="button" className={off ? 'pad off' : 'pad'} data-pad={name} aria-label={label} tabIndex={-1}>
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  </button>
);

// The buttons for walking and jumping on a touch screen.
//
// What is pressed is worked out again at every touch, from the list of fingers
// that are on the glass. Counting "down" and "up" instead goes wrong on an
// iPhone: Safari can keep the "up" to itself when it takes a finger for a swipe
// between pages, and then the character walks on alone.
export default function Pads({ words: w, plank, onHold }) {
  const box = useRef(null);
  const again = useRef(null);

  useEffect(() => {
    const el = box.current;
    const pads = [...el.querySelectorAll('.pad')];
    let touches = false; // whether this browser tells about fingers
    let fingers = [];
    let gone = []; // fingers that were replaced by a newer one on the same button
    let pointers = []; // a mouse or a pen
    let held = [];

    const under = ({ x, y }) => {
      let best = null;
      let bestD = SLACK;
      for (const pad of pads) {
        if (pad.classList.contains('off')) continue;
        const r = pad.getBoundingClientRect();
        const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
        if (d < bestD) {
          best = pad.dataset.pad;
          bestD = d;
        }
      }
      return best;
    };
    const apply = () => {
      const now = [...fingers, ...pointers].map(under);
      for (const pad of pads) {
        const name = pad.dataset.pad;
        const on = now.includes(name);
        pad.classList.toggle('on', on);
        if (on !== held.includes(name)) onHold(name, on);
      }
      held = now;
    };
    again.current = apply;

    const onTouch = (e) => {
      if (!touches) {
        touches = true;
        pointers = [];
      }
      const list = [...e.touches]
        .filter((t) => el.contains(t.target))
        .map((t) => ({ id: t.identifier, x: t.clientX, y: t.clientY }));
      if (e.type === 'touchstart') {
        for (const { identifier } of e.changedTouches) {
          const newer = list.find((f) => f.id === identifier);
          if (newer) gone.push(...list.filter((f) => f !== newer && under(f) === under(newer)).map((f) => f.id));
        }
      }
      gone = gone.filter((id) => list.some((f) => f.id === id));
      fingers = list.filter((f) => !gone.includes(f.id));
      apply();
    };
    const onPointer = (e) => {
      if (e.pointerType === 'touch' && touches) return;
      const known = pointers.some((p) => p.id === e.pointerId);
      if (e.type === 'pointerdown' ? !el.contains(e.target) : !known) return;
      pointers = pointers.filter((p) => p.id !== e.pointerId);
      const down = e.type === 'pointerdown' || (e.type === 'pointermove' && e.buttons > 0);
      if (down) pointers.push({ id: e.pointerId, x: e.clientX, y: e.clientY });
      apply();
    };
    const drop = () => {
      fingers = [];
      pointers = [];
      apply();
    };
    // Keeps Safari from reading a thumb on the buttons as a swipe, a zoom or a selection.
    const own = (e) => e.cancelable && e.preventDefault();

    const heard = { capture: true, passive: true };
    const listeners = [
      ...['touchstart', 'touchmove', 'touchend', 'touchcancel'].map((type) => [window, type, onTouch, heard]),
      ...['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].map((type) => [window, type, onPointer, heard]),
      ...['touchstart', 'touchmove', 'contextmenu'].map((type) => [el, type, own, { passive: false }]),
      [window, 'blur', drop],
      [window, 'pagehide', drop],
      [document, 'visibilitychange', drop],
    ];
    for (const [on, type, fn, how] of listeners) on.addEventListener(type, fn, how);
    return () => {
      for (const [on, type, fn, how] of listeners) on.removeEventListener(type, fn, how);
      drop();
    };
  }, [onHold]);

  useEffect(() => again.current(), [plank]);

  // The button for climbing down stays in the page when it is not of use. If it
  // were taken out under a finger, nobody would hear that finger lift.
  return (
    <div className="pads" ref={box}>
      <Pad name="left" label={w.left} />
      <Pad name="right" label={w.right} />
      <span />
      <Pad name="down" label={w.down} off={!plank} />
      <Pad name="jump" label={w.jump} />
    </div>
  );
}
