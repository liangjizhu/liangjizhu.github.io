import Link from 'next/link';
import Layout from '../../components/Layout';
import PageHead from '../../components/PageHead';
import Prose from '../../components/Prose';
import projects from '../../content/projects';
import { getWriteup, getWriteupIds } from '../../lib/writeups';
import { pickLocalized, useHome, useLanguage } from '../../lib/i18n';

export async function getStaticPaths() {
  return { paths: getWriteupIds().map((slug) => ({ params: { slug } })), fallback: false };
}

export async function getStaticProps({ params }) {
  const ids = getWriteupIds();
  const next = ids[(ids.indexOf(params.slug) + 1) % ids.length];
  return { props: { writeup: getWriteup(params.slug), next: next === params.slug ? null : next } };
}

// The picture at the top, and whether the project lives above or below the water.
const looks = {
  'snow-pole': { ground: 'snow', picture: 'road' },
  'vortex-simulator': { ground: 'deep', picture: 'seabed' },
};

export default function ProjectPage({ writeup, next }) {
  const { locale, t } = useLanguage();
  const home = useHome();
  const doc = pickLocalized(writeup.bodies, locale);
  const look = looks[writeup.id] || { ground: 'deep', picture: 'drone' };
  const nextProject = next && projects.find((p) => p.id === next);

  return (
    <Layout title={doc.title} description={doc.lead} ground={look.ground}>
      <article>
        <PageHead title={doc.title} text={doc.lead} picture={look.picture} />
        <div className="wrap doc">
          <dl className="facts">
            {doc.role && (
              <div>
                <dt>{home.role}</dt>
                <dd>{doc.role}</dd>
              </div>
            )}
            {doc.period && (
              <div>
                <dt>{home.period}</dt>
                <dd>{doc.period}</dd>
              </div>
            )}
            {doc.links.length > 0 && (
              <div>
                <dt>{home.links}</dt>
                {doc.links.map((l) => (
                  <dd key={l.href}>
                    {l.href.startsWith('/') ? (
                      <Link href={l.href}>{l.label}</Link>
                    ) : (
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label}
                      </a>
                    )}
                  </dd>
                ))}
              </div>
            )}
          </dl>
          <Prose>{doc.content}</Prose>
        </div>
      </article>
      <nav className="wrap turn">
        <Link href="/projects">
          <span>{t('nav.projects')}</span>
          {home.allProjects}
        </Link>
        {nextProject && (
          <Link href={`/projects/${next}`}>
            <span>{home.nextProject}</span>
            {pickLocalized(nextProject.title, locale)}
          </Link>
        )}
      </nav>
    </Layout>
  );
}
