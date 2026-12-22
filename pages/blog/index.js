import Layout from '../../components/Layout';
import PageHead from '../../components/PageHead';
import PostList from '../../components/PostList';
import { getAllPostsMeta } from '../../lib/posts';
import { useLanguage } from '../../lib/i18n';

export async function getStaticProps() {
  return { props: { posts: getAllPostsMeta() } };
}

export default function BlogIndex({ posts }) {
  const { locale, t } = useLanguage();
  const here = posts.filter((p) => p.availableLocales.includes(locale));
  const elsewhere = posts.filter((p) => !p.availableLocales.includes(locale));

  return (
    <Layout title={t('blog.title')} ground="snow">
      <PageHead title={t('blog.title')} text={t('blog.subtitle')} picture="peak" />
      <div className="wrap">
        {here.length === 0 && <p>{t('blog.empty')}</p>}
        {here.length > 0 && <PostList posts={here} level={2} />}
        {elsewhere.length > 0 && (
          <>
            <h2 className="sub">{t('blog.availableIn')}</h2>
            <PostList posts={elsewhere} />
          </>
        )}
      </div>
    </Layout>
  );
}
