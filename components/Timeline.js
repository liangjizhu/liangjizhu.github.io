import site from '../content/site';
import { useLanguage } from '../lib/i18n';

const suffix = { en: 'En', es: 'Es', zh: 'Zh' };

export default function Timeline({ level = 3, limit }) {
  const { locale } = useLanguage();
  const s = suffix[locale] || 'En';
  const Title = `h${level}`;
  return (
    <ol className="timeline">
      {site.about.timeline.slice(0, limit).map((item) => (
        <li key={item.year + item.titleEn}>
          <span className="year">{item.year}</span>
          <Title>{item[`title${s}`]}</Title>
          <p>{item[`text${s}`]}</p>
        </li>
      ))}
    </ol>
  );
}
