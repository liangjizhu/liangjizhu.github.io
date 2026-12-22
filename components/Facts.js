import { pickLocalized, useLanguage } from '../lib/i18n';

// The `facts` of a hobby: a label, a value and, unless `brief`, a sentence.
export default function Facts({ list, brief }) {
  const { locale } = useLanguage();
  const say = (o) => (typeof o === 'string' ? o : pickLocalized(o, locale));

  return (
    <dl className="tally">
      {list.map((f) => (
        <div key={f.label.en || f.label}>
          <dt>{say(f.label)}</dt>
          <dd>
            <strong>{say(f.value)}</strong>
            {!brief && <span>{say(f.text)}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
