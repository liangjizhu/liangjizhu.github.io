import Link from 'next/link';
import Layout from '../../components/Layout';
import PageHead from '../../components/PageHead';
import Prose from '../../components/Prose';
import { getAllSlugs, getPost, getAdjacentPosts } from '../../lib/posts';
import { useLanguage, defaultLocale } from '../../lib/i18n';
import { localeLabels } from '../../content/translations';
import { formatDate } from '../../lib/format';

export async function getStaticPaths() {
  return { paths: getAllSlugs().map((slug) => ({ params: { slug } })), fallback: false };
}

export async function getStaticProps({ params }) {
  const post = getPost(params.slug);
  if (!post) return { notFound: true };
  const { prev, next } = getAdjacentPosts(params.slug);
  return { props: { post, prev, next } };
}

export default function BlogPost({ post, prev, next }) {
  const { locale, t, setLocale } = useLanguage();
  const lang = post.availableLocales.includes(locale)
    ? locale
    : post.originalLocale || post.availableLocales[0] || defaultLocale;
  const info = post.localized[lang];
  const others = post.availableLocales.filter((l) => l !== lang);
  const titleOf = (p) => (p.localized[locale] || p.localized[p.availableLocales[0]])?.title;

  return (
    <Layout title={info.title} description={info.excerpt} ground="snow">
      <article>
        <PageHead title={info.title} text={info.excerpt} narrow>
          <p className="meta">
            {formatDate(post.date, locale)}
            {' · '}
            {t('common.readingTime')(info.readingMinutes)}
            {post.updated && ` · ${t('blog.updatedOn')} ${formatDate(post.updated, locale)}`}
            {post.tags.length > 0 && ` · ${post.tags.join(', ')}`}
          </p>
          {lang !== locale && (
            <p className="meta">{`${t('blog.writtenIn')} ${localeLabels[lang].native}.`}</p>
          )}
        </PageHead>
        <div className="wrap post" lang={lang === 'zh' ? 'zh-CN' : lang}>
          <Prose>{post.bodies[lang]}</Prose>
        </div>
        {others.length > 0 && (
          <div className="wrap post also">
            <span>{t('blog.availableIn')}</span>
            {others.map((l) => (
              <button key={l} type="button" lang={l === 'zh' ? 'zh-CN' : l} onClick={() => setLocale(l)}>
                {localeLabels[l].native}
              </button>
            ))}
          </div>
        )}
      </article>
      <nav className="wrap post turn">
        {prev ? (
          <Link href={`/blog/${prev.slug}`}>
            <span>{t('blog.prev')}</span>
            {titleOf(prev)}
          </Link>
        ) : (
          <Link href="/blog">
            <span>{t('nav.blog')}</span>
            {t('blog.back')}
          </Link>
        )}
        {next && (
          <Link href={`/blog/${next.slug}`}>
            <span>{t('blog.next')}</span>
            {titleOf(next)}
          </Link>
        )}
      </nav>
    </Layout>
  );
}
