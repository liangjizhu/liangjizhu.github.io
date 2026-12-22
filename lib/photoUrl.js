import { pickLocalized } from './i18n';

export const photoUrl = (place, photo, width) => {
  const w = photo.widths.find((x) => x >= width) || photo.widths[photo.widths.length - 1];
  return `/photos/${place}/${photo.id}-${w}.webp`;
};

export const photoSet = (place, photo) =>
  photo.widths.map((w) => `/photos/${place}/${photo.id}-${w}.webp ${w}w`).join(', ');

// "san-sebastian" is shown as "San Sebastian" until place.json gives it a name.
export function placeName(place, locale, known) {
  if (place.name) return typeof place.name === 'string' ? place.name : pickLocalized(place.name, locale);
  if (known[place.slug]) return known[place.slug];
  return place.folder.replace(/[-_]+/g, ' ').replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase());
}

export const wording = (v, locale) => (v && typeof v === 'object' ? pickLocalized(v, locale) : v);
