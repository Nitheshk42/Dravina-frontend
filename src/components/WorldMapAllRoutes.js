import { ComposableMap, Geographies, Geography, Marker, Line } from 'react-simple-maps';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const HUB = { name: 'United States', flag: '🇺🇸', coords: [-95, 38] };

// ─── 7 CORRIDOR DESTINATIONS ─────────────────────────────────
const ROUTES = [
  { code: 'GBP', flag: '🇬🇧', name: 'United Kingdom', coords: [-2, 54] },
  { code: 'EUR', flag: '🇪🇺', name: 'Europe',         coords: [10, 51] },
  { code: 'INR', flag: '🇮🇳', name: 'India',           coords: [78, 22] },
  { code: 'AUD', flag: '🇦🇺', name: 'Australia',       coords: [133, -25] },
  { code: 'CAD', flag: '🇨🇦', name: 'Canada',          coords: [-96, 60] },
  { code: 'SGD', flag: '🇸🇬', name: 'Singapore',       coords: [103, 1] },
  { code: 'AED', flag: '🇦🇪', name: 'UAE',             coords: [54, 24] },
];

// Colors passed in so the map can match whichever dashboard theme hosts it.
function WorldMapAllRoutes({ accent = '#6a8c7a', land = '#262626', bg = '#1e1e1e', border = '#2e2e2e', text = '#f0f0f0', muted = '#8f8f8f' }) {
  return (
    <div className="rounded-3xl p-7" style={{ background: bg, border: `1px solid ${border}` }}>
      <div className="mb-4">
        <h3 className="font-semibold text-xl m-0" style={{ color: text }}>Your corridors</h3>
        <p className="text-sm mt-1 m-0" style={{ color: muted }}>{HUB.flag} United States → 7 countries, direct.</p>
      </div>

      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 120, center: [20, 20] }}
        style={{ width: '100%', height: '380px' }}
      >
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map(geo => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                style={{
                  default: { fill: land, stroke: border, strokeWidth: 0.5, outline: 'none' },
                  hover:   { fill: land, outline: 'none' },
                  pressed: { fill: land, outline: 'none' },
                }}
              />
            ))
          }
        </Geographies>

        {ROUTES.map(r => (
          <Line key={`line-${r.code}`}
            from={HUB.coords} to={r.coords}
            stroke={accent} strokeOpacity={0.6} strokeWidth={1.5}
            strokeDasharray="5,4" strokeLinecap="round" />
        ))}

        <Marker coordinates={HUB.coords}>
          <circle r={11} fill={accent} stroke={text} strokeWidth={2} />
          <circle r={20} fill={accent} fillOpacity={0.25} />
          <text textAnchor="middle" y={-24} style={{ fontSize: '11px', fill: text, fontWeight: '700', fontFamily: 'Sora, Arial' }}>
            {HUB.flag} USD
          </text>
        </Marker>

        {ROUTES.map(r => (
          <Marker key={`node-${r.code}`} coordinates={r.coords}>
            <circle r={8} fill={land} stroke={accent} strokeWidth={1.5} />
            <text textAnchor="middle" y={-16} style={{ fontSize: '10px', fill: muted, fontWeight: '600', fontFamily: 'Sora, Arial' }}>
              {r.flag} {r.code}
            </text>
          </Marker>
        ))}
      </ComposableMap>
    </div>
  );
}

export default WorldMapAllRoutes;
