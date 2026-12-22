// Turns the id of a place in the world into something to read.
import hobbies from '../../content/hobbies';
import projects from '../../content/projects';
import site from '../../content/site';
import { pickLocalized } from '../i18n';
import { photoUrl, placeName } from '../photoUrl';

const SUFFIX = { en: 'En', es: 'Es', zh: 'Zh' };

export function describe(id, { locale, words, home, posts, writeups, jobs, photos }) {
  const own = words.things[id] || {};
  const say = (o) => pickLocalized(o, locale);
  const [kind, key] = id.split(':');

  if (kind === 'project') {
    const p = projects.find((q) => q.id === key);
    const links = [{ label: words.source, href: p.href }];
    if (writeups.includes(key)) links.unshift({ label: home.writeup, href: `/projects/${key}/` });
    return { title: say(p.title), text: [say(p.summary)], note: p.tags.join(', '), links };
  }
  if (kind === 'post') {
    const post = posts.find((q) => q.slug === key);
    const text = post.localized[locale] || post.localized[post.originalLocale];
    return { title: text.title, text: [text.excerpt], links: [{ label: words.readPost, href: `/blog/${key}/` }] };
  }
  if (kind === 'photos') {
    const place = photos.find((q) => q.slug === key);
    const name = placeName(place, locale, home.places);
    return {
      title: home.photosOf(name),
      text: [],
      images: place.photos.map((q) => photoUrl(key, q, 480)),
      links: [{ label: home.allFrom(name), href: `/photos/${key}/` }],
    };
  }
  const job = jobs[id];
  if (job) {
    const j = job[locale];
    return { title: j.title, note: `${j.where}\n${j.when}`, text: j.bullets.slice(0, 2), links: [{ label: words.things.cv.read, href: '/cv/' }] };
  }
  const entry = { uc3m: 'UC3M', ntnu: 'NTNU', uka: 'UKA' }[id];
  if (entry) {
    const e = site.about.timeline.find((q) => q.titleEn.includes(entry));
    const s = SUFFIX[locale];
    return { title: e[`title${s}`], note: e.year, text: [e[`text${s}`]], links: [{ label: home.moreAbout, href: '/about/' }, ...(own.links || [])] };
  }
  const hobby = hobbies.find((h) => h.id === id);
  if (hobby) {
    const { gear } = hobby;
    return {
      title: say(hobby.title),
      text: gear ? [say(hobby.text), words.lens] : [say(hobby.text)],
      gear,
      picture: hobby.picture,
      facts: hobby.facts,
      links: gear && photos.length > 0 ? [{ label: home.photos, href: '/photos/' }] : [],
    };
  }
  if (id === 'cv') {
    return {
      title: own.title,
      text: [own.text],
      links: [
        { label: own.read, href: '/cv/' },
        { label: own.pdf, href: site.cvFiles[locale] },
      ],
    };
  }
  if (id === 'bottom') {
    return { title: home.bottomTitle, text: [home.bottom], links: [{ label: site.email, href: `mailto:${site.email}` }] };
  }
  return { title: own.title, text: [own.text], links: own.link ? [{ label: own.link, href: '/about/' }] : [] };
}
