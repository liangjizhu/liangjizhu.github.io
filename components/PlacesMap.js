import map from '../content/places-map.json';
import { useHome, useLanguage } from '../lib/i18n';
import { formatNumber } from '../lib/format';

const labelAt = {
  wenxi: { dx: -14, dy: 34, anchor: 'end' },
  madrid: { dx: 0, dy: 36, anchor: 'middle' },
  trondheim: { dx: 0, dy: -18, anchor: 'middle' },
};

export default function PlacesMap() {
  const { locale } = useLanguage();
  const home = useHome();
  const km = map.routes.map((r) => formatNumber(r.km, locale));
  return (
    <div className="map" role="img" aria-label={home.mapLabel(...km)}>
      <svg viewBox={`0 0 ${map.w} ${map.h}`} aria-hidden="true">
        <image href="/scene/land.svg" width={map.w} height={map.h} />
        {map.routes.map((r) => (
          <path key={r.id} d={r.d} className="route" />
        ))}
        {Object.entries(map.places).map(([id, [x, y]]) => (
          <g key={id}>
            <circle cx={x} cy={y} r="7" className="place" />
            <text x={x + labelAt[id].dx} y={y + labelAt[id].dy} textAnchor={labelAt[id].anchor}>
              {home.places[id]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
