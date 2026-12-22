import Link from 'next/link';
import Layout from '../../components/Layout';
import PageHead from '../../components/PageHead';
import Photos from '../../components/Photos';
import { useHome, useLanguage } from '../../lib/i18n';
import { getPlace, getPlaces } from '../../lib/photos';
import { placeName, wording } from '../../lib/photoUrl';

export async function getStaticPaths() {
  return { paths: getPlaces().map((p) => ({ params: { place: p.slug } })), fallback: false };
}

export async function getStaticProps({ params }) {
  return { props: { place: getPlace(params.place) } };
}

export default function PlacePhotosPage({ place }) {
  const home = useHome();
  const { locale } = useLanguage();
  const name = placeName(place, locale, home.places);
  return (
    <Layout title={home.photosOf(name)} ground="snow">
      <PageHead title={name} text={wording(place.text, locale)}>
        <p className="meta">{home.photoCount(place.photos.length)}</p>
      </PageHead>
      <div className="wrap">
        <Photos place={place.slug} name={name} photos={place.photos} />
        <p className="after">
          <Link href="/photos">{home.photos}</Link>
        </p>
      </div>
    </Layout>
  );
}
