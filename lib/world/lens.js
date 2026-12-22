// The working camera in the world. A photo is a piece of one wide shot. How
// big a piece follows from the lens and the sensor, as with a real camera.
import { canvas } from './noise';

export const SHOT = [720, 480]; // the wide shot, in pixels of the art
const FIELD = 36 / 16; // and what it covers: a 16mm lens on a full frame sensor

// `lens` has a focal length `mm` and the width of the `sensor` behind it, in mm.
export function develop(shot, lens, flash, target) {
  const { image, x, y } = shot;
  const w = Math.min(image.width, Math.round((image.width * lens.sensor) / lens.mm / FIELD));
  const h = Math.round((w * 2) / 3);
  const fit = (v, size, room) => Math.round(Math.max(0, Math.min(room - size, v)));
  const print = canvas(w, h);
  const p = print.getContext('2d');
  const left = fit(x - w / 2, w, image.width);
  const top = fit(y - h * 0.56, h, image.height);
  p.drawImage(image, -left, -top);
  if (flash) {
    // Light multiplies: add the picture to itself, less and less with distance.
    const lit = canvas(w, h);
    const l = lit.getContext('2d');
    l.drawImage(print, 0, 0);
    const reach = l.createRadialGradient(x - left, y - top, 6, x - left, y - top, 120);
    reach.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
    reach.addColorStop(0.4, 'rgba(0, 0, 0, 0.5)');
    reach.addColorStop(1, 'rgba(0, 0, 0, 0)');
    l.globalCompositeOperation = 'destination-in';
    l.fillStyle = reach;
    l.fillRect(0, 0, w, h);
    p.globalCompositeOperation = 'lighter';
    p.drawImage(lit, 0, 0);
  }
  const k = Math.max(2, Math.round(2000 / w)); // whole steps, so every pixel stays square
  Object.assign(target, { width: w * k, height: h * k });
  const g = target.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(print, 0, 0, w * k, h * k);
}
