import Link from 'next/link';
import Facts from '../components/Facts';
import Layout from '../components/Layout';
import PageHead from '../components/PageHead';
import PlacesMap from '../components/PlacesMap';
import Timeline from '../components/Timeline';
import { getPlaces } from '../lib/photos';
import { useHome, useLanguage, pickLocalized } from '../lib/i18n';
import hobbies from '../content/hobbies';
import site from '../content/site';

// A camera with its lenses, in two short lines.
const kit = ({ name, brief, lenses }) => ({ label: name, value: brief || lenses.map((l) => l.name).join(', ') });
const suffix = { en: 'En', es: 'Es', zh: 'Zh' };

export async function getStaticProps() {
  return { props: { photos: getPlaces().length } };
}

export default function AboutPage({ photos }) {
  const { locale, t } = useLanguage();
  const home = useHome();
  const s = suffix[locale] || 'En';
  const story = pickLocalized(site.about.story, locale);
  const values = pickLocalized(site.about.values, locale);

  return (
    <Layout title={t('about.title')} ground="snow">
      <PageHead title={t('about.title')} text={t('about.subtitle')} picture="fjord" />
      <div className="wrap who">
        <img src="/portrait.webp" alt={home.portrait} width="900" height="1350" />
        <div>
          <h2>{t('about.storyHeading')}</h2>
          <div className="story">
            {story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>

      <section className="wrap band">
        <h2>{t('about.timelineHeading')}</h2>
        <Timeline />
      </section>

      <section className="wrap band">
        <h2>{home.hobbiesTitle}</h2>
        <ul className="hobbies">
          {hobbies.map((h) => (
            <li key={h.id}>
              <h3>{pickLocalized(h.title, locale)}</h3>
              <p>{pickLocalized(h.text, locale)}</p>
              {h.facts && <Facts list={h.facts} brief />}
              {h.gear && <Facts list={h.gear.map(kit)} brief />}
              {h.id === 'camera' && photos > 0 && <Link href="/photos">{home.photos}</Link>}
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap band">
        <h2>{t('about.valuesHeading')}</h2>
        <ul className="values">
          {values.map((v) => (
            <li key={v.title}>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap band split">
        <div>
          <h2>{t('about.stackHeading')}</h2>
          <dl className="pairs">
            {site.about.stack.map((g) => (
              <div key={g.group.en}>
                <dt>{pickLocalized(g.group, locale)}</dt>
                <dd>{pickLocalized(g.items, locale).join(locale === 'zh' ? '、' : ', ')}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>{t('about.languagesHeading')}</h2>
          <dl className="pairs">
            {site.about.languages.map((l) => (
              <div key={l.code}>
                <dt>{l[`label${s}`]}</dt>
                <dd>{l[`level${s}`]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="deep band about-map">
        <div className="wrap">
          <h2>{home.placesTitle}</h2>
        </div>
        <PlacesMap />
      </section>
    </Layout>
  );
}
