// Loads the project write-ups in content/projects/<id>/{en,es,zh}.md.
// Runs at build time only.
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import projects from '../content/projects';

const DIR = path.join(process.cwd(), 'content', 'projects');
const LOCALES = ['en', 'es', 'zh'];

function read(id, locale) {
  const file = path.join(DIR, id, `${locale}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  return {
    title: data.title || id,
    lead: data.lead || '',
    role: data.role || '',
    period: data.period ? String(data.period) : '',
    links: Array.isArray(data.links) ? data.links : [],
    content: content.trim(),
  };
}

export function getWriteup(id) {
  const bodies = {};
  for (const locale of LOCALES) {
    const body = read(id, locale);
    if (body) bodies[locale] = body;
  }
  return Object.keys(bodies).length ? { id, bodies } : null;
}

// Ids of all projects that have a write-up, in the order of content/projects.js.
export function getWriteupIds() {
  return projects.map((p) => p.id).filter((id) => getWriteup(id));
}
