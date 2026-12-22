import { useLanguage } from '../lib/i18n';
import { locales, localeLabels } from '../content/translations';

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();
  return (
    <div role="group" aria-label={t('language.switch')} className="langs">
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          lang={code === 'zh' ? 'zh-CN' : code}
          onClick={() => setLocale(code)}
          aria-pressed={code === locale}
          aria-label={localeLabels[code].native}
        >
          {localeLabels[code].short}
        </button>
      ))}
    </div>
  );
}
