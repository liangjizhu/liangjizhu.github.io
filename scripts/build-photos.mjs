// Turns photos/<place>/* into what the site shows: three sizes of WebP per
// picture and a list of them in public/photos/list.json. Runs before each build.
// The published files carry no metadata, so no location or camera data.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { listPlaces, readExif, root } from './photo-tools.mjs';

const WIDTHS = [480, 960, 1920];
const out = path.join(root, 'public', 'photos');
const warn = (file, text) => {
  const name = path.relative(root, file);
  console.warn(process.env.GITHUB_ACTIONS ? `::warning file=${name}::${text}` : `photos: ${name}: ${text}`);
};

async function build(place, name) {
  const file = path.join(place.dir, name);
  const input = fs.readFileSync(file);
  const id = crypto.createHash('sha256').update(input).digest('hex').slice(0, 12);
  const meta = await sharp(input).metadata();
  const { taken, hasPosition } = readExif(meta);
  if (hasPosition) {
    warn(file, 'This original stores where it was taken, and everyone can download it from the repository. Run "npm run photos" before you commit.');
  }
  const turned = (meta.orientation || 1) >= 5;
  const w = turned ? meta.height : meta.width;
  const h = turned ? meta.width : meta.height;
  const widths = [...new Set(WIDTHS.map((x) => Math.min(x, w)))];
  const dir = path.join(out, place.slug);
  fs.mkdirSync(dir, { recursive: true });
  for (const width of widths) {
    const target = path.join(dir, `${id}-${width}.webp`);
    if (fs.existsSync(target)) continue;
    await sharp(input).rotate().resize({ width }).toColourspace('srgb').webp({ quality: 78 }).toFile(target);
  }
  const { dominant: c } = await sharp(path.join(dir, `${id}-${widths[0]}.webp`)).stats();
  return {
    id,
    name,
    w,
    h,
    widths,
    tone: `rgb(${c.r} ${c.g} ${c.b})`,
    taken: taken ? new Date(taken).toISOString() : null,
  };
}

const places = [];
for (const place of listPlaces()) {
  for (const f of place.skipped) {
    warn(path.join(place.dir, f), /\.hei[cf]$/i.test(f) ? 'HEIC cannot be read here. Export it as JPEG.' : 'Not a picture, skipped.');
  }
  const photos = [];
  const queue = [...place.files];
  const worker = async () => {
    for (let name = queue.shift(); name; name = queue.shift()) {
      try {
        photos.push(await build(place, name));
      } catch (err) {
        warn(path.join(place.dir, name), `Could not be read, skipped. ${err.message}`);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, worker));
  if (!photos.length) continue;

  let info = {};
  const infoFile = path.join(place.dir, 'place.json');
  if (fs.existsSync(infoFile)) {
    try {
      info = JSON.parse(fs.readFileSync(infoFile, 'utf8'));
    } catch (err) {
      warn(infoFile, `Not valid JSON, ignored. ${err.message}`);
    }
  }
  // Newest first. Pictures without a date come last, by file name.
  photos.sort((a, b) => (b.taken || '').localeCompare(a.taken || '') || a.name.localeCompare(b.name));
  places.push({
    slug: place.slug,
    folder: place.folder,
    name: info.name || null,
    text: info.text || null,
    photos: photos.map(({ name, ...p }) => ({ ...p, caption: info.captions?.[name] || null })),
  });
}

// The place with the newest picture comes first.
places.sort((a, b) => (b.photos[0].taken || '').localeCompare(a.photos[0].taken || '') || a.slug.localeCompare(b.slug));

// Drop files that belong to pictures that are no longer there.
const wanted = new Set(places.flatMap((p) => p.photos.flatMap((q) => q.widths.map((w) => `${p.slug}/${q.id}-${w}.webp`))));
if (fs.existsSync(out)) {
  for (const f of fs.readdirSync(out, { recursive: true }).map(String)) {
    if (f.endsWith('.webp') && !wanted.has(f.split(path.sep).join('/'))) fs.rmSync(path.join(out, f));
  }
}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'list.json'), JSON.stringify(places));
const total = places.reduce((n, p) => n + p.photos.length, 0);
console.log(total ? `photos: ${total} in ${places.length} place(s)` : 'photos: none yet');
