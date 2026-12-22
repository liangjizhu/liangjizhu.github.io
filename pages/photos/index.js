import Link from 'next/link';
import Layout from '../../components/Layout';
import PageHead from '../../components/PageHead';
import Photos from '../../components/Photos';
import { useHome, useLanguage } from '../../lib/i18n';
import { getPlaces } from '../../lib/photos';
import { placeName, wording } from '../../lib/photoUrl';

const SHOWN = 6;

export async function getStaticProps() {
  const places = getPlaces().map((p) => ({ ...p, total: p.photos.length, photos: p.photos.slice(0, SHOWN) }));
  return { props: { places } };
}

export default function PhotosPage({ places }) {
  const home = useHome();
  const { locale } = useLanguage();
  return (
    <Layout title={home.photos} ground="snow" noIndex={!places.length}>
      <PageHead title={home.photos} text={places.length ? home.photosText : home.noPhotos} />
      {places.map((p) => {
        const name = placeName(p, locale, home.places);
        return (
          <section className="wrap shots-place" key={p.slug}>
            <h2>
              <Link href={`/photos/${p.slug}`}>{name}</Link>
            </h2>
            {p.text && <p className="place-text">{wording(p.text, locale)}</p>}
            <Photos place={p.slug} name={name} photos={p.photos} />
            {p.total > SHOWN && (
              <p className="after">
                <Link href={`/photos/${p.slug}`}>{`${home.allFrom(name)} (${p.total})`}</Link>
              </p>
            )}
          </section>
        );
      })}
    </Layout>
  );
}
