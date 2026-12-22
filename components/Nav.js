import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useHome, useT } from '../lib/i18n';
import site from '../content/site';
import LanguageSwitcher from './LanguageSwitcher';
import Seal from './Seal';

const links = [
  { href: '/projects', tKey: 'nav.projects' },
  { href: '/blog', tKey: 'nav.blog' },
  { href: '/about', tKey: 'nav.about' },
  { href: '/cv', tKey: 'nav.cv' },
];

export default function Nav({ children }) {
  const t = useT();
  const home = useHome();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const items = links.map((l) => ({ href: l.href, label: t(l.tKey) }));
  // Set in next.config.js: the photos get a link once there are any.
  if (process.env.HAS_PHOTOS) items.splice(2, 0, { href: '/photos', label: home.photos });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`nav${open ? ' is-open' : ''}`}>
      <div className="nav-row">
        <Link href="/" className="brand" aria-label={`${site.name}, ${t('nav.home')}`} onClick={() => setOpen(false)}>
          <Seal small size={32} />
          <span className="brand-name">{site.name}</span>
        </Link>
        {children}
        <nav id="site-links" className="links">
          {items.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={router.pathname.startsWith(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <LanguageSwitcher />
        <button
          type="button"
          className="menu"
          aria-expanded={open}
          aria-controls="site-links"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? home.close : home.menu}
        </button>
      </div>
    </header>
  );
}
