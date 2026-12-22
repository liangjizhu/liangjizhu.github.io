import Layout from '../components/Layout';
import PageHead from '../components/PageHead';
import cvs from '../cv/content';
import site from '../content/site';
import { useLanguage } from '../lib/i18n';

// The CV as a page, from the same text as the PDFs, so it reads well on a phone.
export default function CVPage() {
  const { locale, t } = useLanguage();
  const cv = cvs[locale] || cvs.en;
  const file = site.cvFiles[locale] || site.cvFiles.en;

  return (
    <Layout title={t('cv.title')} ground="snow">
      <PageHead title={cv.name} text={`${cv.role}, ${cv.place}`}>
        <p className="actions">
          <a href={file} download className="btn">
            {t('cv.download')}
          </a>
          <a href={file} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">
            {t('cv.openInTab')}
          </a>
        </p>
      </PageHead>
      <div className="wrap cv">
        <aside>
          <section>
            <h2>{cv.headings.contact}</h2>
            <ul>
              {cv.contact.map(([, text, href]) => (
                <li key={href}>
                  <a href={href}>{text}</a>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>{cv.headings.languages}</h2>
            <ul>
              {cv.languages.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>{cv.headings.skills}</h2>
            <ul>
              {cv.skills.map(([, text]) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>{cv.headings.interests}</h2>
            <ul>
              {cv.interests.map(([, text]) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </section>
        </aside>
        <div className="cv-main">
          {cv.sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.text && <p>{s.text}</p>}
              {(s.items || []).map((x) => (
                <article key={x.title}>
                  <h3>{x.title}</h3>
                  {x.where && <p className="where">{x.where}</p>}
                  {(x.when || x.note) && <p className="when">{x.when || x.note}</p>}
                  {x.bullets && (
                    <ul>
                      {x.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </section>
          ))}
        </div>
      </div>
    </Layout>
  );
}
