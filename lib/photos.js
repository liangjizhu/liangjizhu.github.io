// Reads the list that scripts/build-photos.mjs makes. Only for getStaticProps.
import fs from 'fs';
import path from 'path';

const LIST = path.join(process.cwd(), 'public', 'photos', 'list.json');

export function getPlaces() {
  return fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, 'utf8')) : [];
}

export function getPlace(slug) {
  return getPlaces().find((p) => p.slug === slug) || null;
}
