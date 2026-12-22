import Link from 'next/link';
import Layout from '../components/Layout';
import Altitude from '../components/Altitude';
import Road from '../components/Road';
import Seabed from '../components/Seabed';
import ProjectList from '../components/ProjectList';
import PostList from '../components/PostList';
import PlacesMap from '../components/PlacesMap';
import Timeline from '../components/Timeline';
import { getAllPostsMeta } from '../lib/posts';
import { getWriteupIds } from '../lib/writeups';
import { pickLocalized, useHome, useLanguage } from '../lib/i18n';
import { formatNumber } from '../lib/format';
import projects from '../content/projects';
import site from '../content/site';

export async function getStaticProps() {
  return { props: { posts: getAllPostsMeta().slice(0, 3), writeups: getWriteupIds() } };
}

const LEADING = ['snow-pole', 'vortex-simulator'];

export default function Home({ posts, writeups }) {
  const home = useHome();
  const { locale, t } = useLanguage();
  const byId = (id) => projects.find((p) => p.id === id);
  const pole = byId('snow-pole');
  const drone = byId('vortex-simulator');
  const rest = projects.filter((p) => !LEADING.includes(p.id));

  const go = (p) =>
    writeups.includes(p.id) ? (
      <Link href={`/projects/${p.id}`} className="btn">
        {home.writeup}
      </Link>
    ) : (
      <a href={p.href} className="btn" target="_blank" rel="noopener noreferrer">
        {home.onGithub}
      </a>
    );

  return (
    <Layout ground="snow" navExtra={<Altitude />} bare>
      <div className="home">
        <Road />

        <section className="snowfield" id="work" data-alt="620">
          <div className="wrap split">
            <div>
              <h2>{pickLocalized(pole.title, locale)}</h2>
              <p className="big">{pickLocalized(pole.summary, locale)}</p>
              {go(pole)}
            </div>
            <div>
              <figure className="bars">
                <figcaption>{home.road.scores}</figcaption>
                {home.road.bars.map((b, i) => (
                  <div key={b.name} className={i === 0 ? 'bar best' : 'bar'}>
                    <span className="bar-name">{b.name}</span>
                    <span className="bar-value">{`${formatNumber(b.value, locale, 2)}%`}</span>
                    <span className="bar-line" style={{ width: `${b.value}%` }} />
                  </div>
                ))}
              </figure>
              <p className="aside">{home.road.about}</p>
            </div>
          </div>
        </section>

        <section className="shore" data-alt="60">
          <img src="/scene/fjord.webp" alt="" loading="lazy" width="2400" height="634" />
          <p className="place-name">{home.shore}</p>
        </section>

        <div className="sea deep">
          <svg className="surface" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 20C120 6 210 30 340 22S560 4 700 16 930 34 1060 22 1310 6 1440 18V40H0Z" />
          </svg>

          <section className="wrap split dive" data-alt="0">
            <div>
              <h2>{pickLocalized(drone.title, locale)}</h2>
              <p className="big">{pickLocalized(drone.summary, locale)}</p>
              {go(drone)}
            </div>
            <img className="drone" src="/scene/drone.webp" alt="" loading="lazy" width="471" height="297" />
          </section>

          <section data-alt="-24">
            <Seabed />
            <div className="wrap">
              <p className="aside seabed-note">{home.sea.about}</p>
            </div>
          </section>

          <section className="wrap band" data-alt="-90">
            <h2>{home.more}</h2>
            <ProjectList projects={rest} writeups={writeups} />
          </section>

          <section className="wrap band" data-alt="-220">
            <h2>{t('home.latestPosts')}</h2>
            <PostList posts={posts} />
            <p className="after">
              <Link href="/blog">{home.allPosts}</Link>
            </p>
          </section>

          <section className="band" data-alt="-360">
            <div className="wrap">
              <h2>{home.placesTitle}</h2>
            </div>
            <PlacesMap />
            <div className="wrap who">
              <img src="/portrait.webp" alt={home.portrait} loading="lazy" width="900" height="1350" />
              <div>
                <p className="big">{t('hero.intro')}</p>
                <Timeline limit={3} />
                <p className="after">
                  <Link href="/about">{home.moreAbout}</Link>
                </p>
              </div>
            </div>
          </section>

          <section className="wrap bottom" data-alt="-617">
            <h2>{home.bottomTitle}</h2>
            <p className="big">{home.bottom}</p>
            <a className="mail" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </section>
        </div>
      </div>
    </Layout>
  );
}
