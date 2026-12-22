import Head from 'next/head';
import Nav from './Nav';
import Footer from './Footer';
import { useHome, useLanguage } from '../lib/i18n';
import site from '../content/site';
import { translations } from '../content/translations';

// `ground` sets the palette of the page: "snow" above the water, "deep" below.
export default function Layout({ children, title, description, noIndex, ground = 'snow', navExtra, bare }) {
  const { locale } = useLanguage();
  const home = useHome();
  const dict = translations[locale] || translations.en;
  const pageTitle = title
    ? `${title} · ${dict.site.title}`
    : `${dict.site.title} — ${dict.site.tagline}`;
  const pageDescription = description || dict.site.description;
  const image = `${site.url}/og.jpg`;

  return (
    <div className={`page ${ground}`}>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={ground === 'deep' ? '#06262d' : '#f4f7fa'} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={image} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        {noIndex && <meta name="robots" content="noindex" />}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>
      <a className="skip" href="#main">
        {home.skip}
      </a>
      <Nav>{navExtra}</Nav>
      <main id="main" className={bare ? undefined : 'page-main'}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
