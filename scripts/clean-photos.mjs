// npm run photos
// Run this after adding pictures to photos/ and before committing them. It
// rewrites each new original without its location, camera and other metadata
// (only the date stays, for sorting) and makes very large ones smaller, so the
// repository stays private and small.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { listPlaces, readExif, root } from './photo-tools.mjs';

const LONGEST = 2560;
const stamp = (d) => new Date(d).toISOString().slice(0, 19).replace('T', ' ').replace(/-/g, ':');

let changed = 0;
let seen = 0;
let failed = 0;
for (const place of listPlaces()) {
  for (const f of place.skipped) console.log(`skipped  photos/${place.folder}/${f} (export it as JPEG)`);
  for (const name of place.files) {
    seen++;
    const file = path.join(place.dir, name);
    try {
      const input = fs.readFileSync(file);
      const meta = await sharp(input).metadata();
      const { taken, hasPosition, clean } = readExif(meta);
      if (clean && Math.max(meta.width, meta.height) <= LONGEST) continue;

      const box = { width: LONGEST, height: LONGEST, fit: 'inside', withoutEnlargement: true };
      let picture = sharp(input).rotate().resize(box).toColourspace('srgb');
      if (taken) picture = picture.withExif({ IFD2: { DateTimeOriginal: stamp(taken) } });
      if (/\.jpe?g$/i.test(name)) picture = picture.jpeg({ quality: 90, mozjpeg: true });
      else if (/\.webp$/i.test(name)) picture = picture.webp({ quality: 90 });
      fs.writeFileSync(file, await picture.toBuffer());
      changed++;
      console.log(`cleaned  ${path.relative(root, file)}${hasPosition ? ' (location removed)' : ''}`);
    } catch (err) {
      failed++;
      console.error(`FAILED   ${path.relative(root, file)}: ${err.message}`);
    }
  }
}
console.log(seen ? `${changed} of ${seen} pictures cleaned.` : 'No pictures in photos/ yet.');
if (failed) {
  console.error(`${failed} could not be read. Take them out before you commit.`);
  process.exitCode = 1;
}
