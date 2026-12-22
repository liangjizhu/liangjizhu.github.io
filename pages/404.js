import Link from 'next/link';
import Layout from '../components/Layout';
import PageHead from '../components/PageHead';
import { useT } from '../lib/i18n';

export default function NotFound() {
  const t = useT();
  return (
    <Layout title="404" noIndex ground="deep">
      <PageHead title={t('notFound.title')} text={t('notFound.subtitle')} picture="drone">
        <p className="actions">
          <Link href="/" className="btn">
            {t('notFound.home')}
          </Link>
        </p>
      </PageHead>
    </Layout>
  );
}
