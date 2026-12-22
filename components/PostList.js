import Link from 'next/link';
import { useLanguage } from '../lib/i18n';
import { localeLabels } from '../content/translations';
import { formatDate } from '../lib/format';

export default function PostList({ posts, level = 3 }) {
  const { locale, t } = useLanguage();
  const Title = `h${level}`;
  return (
    <ul className="rows">
      {posts.map((post) => {
        const lang = post.availableLocales.includes(locale) ? locale : post.originalLocale;
        const info = post.localized[lang];
        return (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="row">
              <span className="row-side">
                {formatDate(post.date, locale)}
                <br />
                {t('common.readingTime')(info.readingMinutes)}
                {lang !== locale && ` · ${localeLabels[lang].native}`}
              </span>
              <span className="row-main">
                <Title>{info.title}</Title>
                <span className="row-text">{info.excerpt}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
