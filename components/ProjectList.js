import Link from 'next/link';
import { pickLocalized, useHome, useLanguage } from '../lib/i18n';

export default function ProjectList({ projects, writeups = [], level = 3 }) {
  const { locale } = useLanguage();
  const home = useHome();
  const Title = `h${level}`;
  return (
    <ul className="rows">
      {projects.map((p) => {
        const inner = (
          <>
            <span className="row-side">{p.tags.join(', ')}</span>
            <span className="row-main">
              <Title>{pickLocalized(p.title, locale)}</Title>
              <span className="row-text">{pickLocalized(p.summary, locale)}</span>
              <span className="row-go">{writeups.includes(p.id) ? home.writeup : home.onGithub}</span>
            </span>
          </>
        );
        return (
          <li key={p.id}>
            {writeups.includes(p.id) ? (
              <Link href={`/projects/${p.id}`} className="row">
                {inner}
              </Link>
            ) : (
              <a href={p.href} className="row" target="_blank" rel="noopener noreferrer">
                {inner}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
