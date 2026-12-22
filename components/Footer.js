import { useHome, useT } from '../lib/i18n';
import site from '../content/site';
import Seal from './Seal';

export default function Footer() {
  const t = useT();
  const home = useHome();
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <Seal size={72} />
        <div className="footer-text">
          <p className="footer-links">
            {site.socials.map((s) => (
              <a
                key={s.id}
                href={s.href}
                target={s.id === 'email' ? undefined : '_blank'}
                rel="noopener noreferrer"
              >
                {s.label}
              </a>
            ))}
            <a href={site.repoUrl} target="_blank" rel="noopener noreferrer">
              {t('footer.sourceCode')}
            </a>
          </p>
          <p>{home.colophon}</p>
          <p>{`© ${new Date().getFullYear()} ${site.name}. ${t('footer.rights')}`}</p>
        </div>
      </div>
    </footer>
  );
}
