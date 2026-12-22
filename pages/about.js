import Layout from '../components/Layout';
import PageHead from '../components/PageHead';
import PlacesMap from '../components/PlacesMap';
import Timeline from '../components/Timeline';
import { useHome, useLanguage, pickLocalized } from '../lib/i18n';
import site from '../content/site';

const suffix = { en: 'En', es: 'Es', zh: 'Zh' };

export default function AboutPage() {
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
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>{g.items.join(', ')}</dd>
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
