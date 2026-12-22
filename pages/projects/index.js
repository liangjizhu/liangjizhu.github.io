import Layout from '../../components/Layout';
import PageHead from '../../components/PageHead';
import ProjectList from '../../components/ProjectList';
import projects from '../../content/projects';
import { useT } from '../../lib/i18n';
import { getWriteupIds } from '../../lib/writeups';

export async function getStaticProps() {
  return { props: { writeups: getWriteupIds() } };
}

export default function ProjectsPage({ writeups }) {
  const t = useT();
  return (
    <Layout title={t('projects.title')} ground="deep">
      <PageHead title={t('projects.title')} text={t('projects.subtitle')} picture="drone" />
      <div className="wrap">
        <ProjectList projects={projects} writeups={writeups} level={2} />
      </div>
    </Layout>
  );
}
