// Shared by build-photos.mjs and clean-photos.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import exifReader from 'exif-reader';

export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const source = path.join(root, 'photos');
const PICTURE = /\.(jpe?g|png|webp|avif|tiff?)$/i;

// Every folder in photos/ is a place. Returns [{ slug, dir, files }].
export function listPlaces() {
  if (!fs.existsSync(source)) return [];
  return fs
    .readdirSync(source, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => {
      const dir = path.join(source, d.name);
      const all = fs.readdirSync(dir).filter((f) => !f.startsWith('.'));
      const slug = d.name
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-|-$/g, '');
      return {
        slug,
        folder: d.name,
        dir,
        files: all.filter((f) => PICTURE.test(f)).sort(),
        skipped: all.filter((f) => !PICTURE.test(f) && f !== 'place.json'),
      };
    })
    .filter((p) => p.slug);
}

// What may stay in an original: the date, and facts about the picture file itself.
const HARMLESS = /^(DateTimeOriginal|Orientation|[XY]Resolution|ResolutionUnit|YCbCrPositioning|ExifTag|ExifVersion|ComponentsConfiguration|FlashpixVersion|ColorSpace|Pixel[XY]Dimension|ImageWidth|ImageLength|BitsPerSample|Compression|SamplesPerPixel|PhotometricInterpretation|PlanarConfiguration)$/;

export function readExif(metadata) {
  const extra = Boolean(metadata.xmp || metadata.iptc);
  if (!metadata.exif) return { taken: null, hasPosition: false, clean: !extra };
  try {
    const { bigEndian, ...exif } = exifReader(metadata.exif);
    const names = Object.values(exif).flatMap((part) => (part && typeof part === 'object' ? Object.keys(part) : []));
    return {
      taken: exif.Photo?.DateTimeOriginal || exif.Image?.DateTime || null,
      hasPosition: names.some((k) => /^GPSL(atitude|ongitude)/.test(k)),
      clean: !extra && names.every((k) => HARMLESS.test(k)),
    };
  } catch {
    return { taken: null, hasPosition: false, clean: false };
  }
}
