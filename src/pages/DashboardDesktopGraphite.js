// ══════════════════════════════════════════════════════════════
// DASHBOARD DESKTOP — "Monochrome Graphite" style
// Same layout/logic as DashboardDesktop.js, recolored: near-black
// grayscale with a single muted sage accent, no navy/teal/gold,
// sans-serif throughout. DashboardDesktop.js and
// DashboardDesktopIvory.js are both untouched and can be swapped
// back in Dashboard.js at any time.
// ══════════════════════════════════════════════════════════════
import { useState } from 'react';
import { FaUserCircle, FaLinkedin, FaTwitter, FaInstagram } from 'react-icons/fa';
import { logoutUser, clearAccessToken } from '../services/api';
import dravinaIcon from '../assets/dravina-icon.png';
import BannerCarousel from '../components/BannerCarousel';
import WorldMapAllRoutes from '../components/WorldMapAllRoutes';

const SAGE = '#6a8c7a';
const SAGE_DIM = '#4f6c5d';
const BORDER = '#2e2e2e';
const PAGE = '#161616';
const CARD = '#1e1e1e';
const CARD_ALT = '#262626';
const TEXT = '#f0f0f0';
const MUTED = '#8f8f8f';

// ─── CIRCLE PROGRESS ─────────────────────────────────────────
const CircleProgress = ({ percentage, color, size = 60 }) => {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" className="flex-shrink-0">
      <circle cx="30" cy="30" r={radius} fill="none" stroke={BORDER} strokeWidth="5" />
      <circle cx="30" cy="30" r={radius} fill="none" stroke={color} strokeWidth="5"
        strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
        strokeLinecap="round" transform="rotate(-90 30 30)"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}/>
    </svg>
  );
};

// ─── REFERRAL BANNER ──────────────────────────────────────────
const ReferralBanner = ({ referral }) => {
  const [copied, setCopied] = useState(false);

  if (!referral || !referral.referralCode) return null;

  const referralLink = `${window.location.origin}/#/signup?ref=${referral.referralCode.trim()}`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Join Draviṇa!', url: referralLink });
      } catch {}
    } else {
      navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="rounded-2xl p-5 mb-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <p className="font-bold m-0 text-base" style={{ color: TEXT }}>Refer & earn $25</p>
      <p className="text-xs m-0 mt-2 mb-3" style={{ color: MUTED }}>
        Share your code — you and your friend both get <strong style={{ color: SAGE }}>$25</strong>.
      </p>
      <button onClick={handleShare}
        className="w-full rounded-xl py-2.5 font-bold text-sm cursor-pointer transition-all duration-200"
        style={{ background: CARD_ALT, color: SAGE, border: `1px solid ${BORDER}` }}>
        {copied ? 'Link copied' : 'Invite a friend'}
      </button>
    </div>
  );
};

// ─── PRICE PULSE ──────────────────────────────────────────────
const PricePulse = ({ rates, currencies, lastUpdated, loading }) => {
  const sparkData = currencies.slice(0, 5).map(c => ({
    code: c.code, flag: c.flag, name: c.name, rate: rates[c.code] || 0,
    trend: Array.from({length: 7}, (_, i) => ({
      value: (rates[c.code] || 1) * (1 + (Math.sin(i + c.code.charCodeAt(0)) * 0.02))
    }))
  }));
  return (
    <div className="rounded-3xl p-7" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-semibold text-xl m-0" style={{ color: TEXT }}>Rate trends</h3>
          <p className="text-sm mt-1 m-0" style={{ color: MUTED }}>7-day movement vs USD</p>
        </div>
        <div className="flex items-center gap-2 rounded-full px-3 py-1.5" style={{ background: CARD_ALT }}>
          <span className="w-2 h-2 rounded-full" style={{ background: SAGE }}/>
          <span className="text-xs font-semibold" style={{ color: SAGE }}>Live</span>
        </div>
      </div>
      {loading ? (
        <div className="flex items-center justify-center h-32"><p style={{ color: MUTED }}>Fetching rates...</p></div>
      ) : (
        <div style={{ overflowX: 'auto', paddingBottom: '8px' }}>
          <div style={{ display: 'flex', gap: '16px', minWidth: 'max-content' }}>
            {sparkData.map(item => {
              const min = Math.min(...item.trend.map(t => t.value));
              const max = Math.max(...item.trend.map(t => t.value));
              const isUp = item.trend[6].value >= item.trend[0].value;
              const points = item.trend.map((t, i) => {
                const x = (i / 6) * 140;
                const y = 40 - ((t.value - min) / (max - min || 1)) * 35;
                return `${x},${y}`;
              }).join(' ');
              return (
                <div key={item.code} className="rounded-2xl p-4 flex-shrink-0"
                  style={{ background: CARD_ALT, border: `1px solid ${BORDER}`, width: '180px' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <span style={{ fontSize: '18px' }}>{item.flag}</span>
                    <div>
                      <p className="font-semibold text-sm m-0" style={{ color: TEXT }}>{item.code}</p>
                      <p className="text-xs m-0" style={{ color: MUTED }}>{item.name}</p>
                    </div>
                  </div>
                  <svg width="148" height="45" style={{ overflow: 'visible' }}>
                    <polyline points={points} fill="none" stroke={isUp ? SAGE : '#a34848'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx={(6/6)*140} cy={40 - ((item.trend[6].value - min) / (max - min || 1)) * 35} r="3" fill={isUp ? SAGE : '#a34848'}/>
                  </svg>
                  <div className="flex justify-between items-center mt-1">
                    <p className="font-semibold text-base m-0" style={{ color: TEXT }}>{item.rate.toFixed(4)}</p>
                    <p className="text-xs font-semibold m-0" style={{ color: isUp ? SAGE : '#a34848' }}>
                      {isUp ? '+' : '-'}{((Math.abs(item.trend[6].value - item.trend[0].value) / item.trend[0].value) * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {!loading && <p className="text-xs text-center mt-4 m-0" style={{ color: MUTED }}>Updated {lastUpdated} — refreshes every 30s</p>}
    </div>
  );
};

// ─── WORLD ROUTE MAP ───────────────────────────────────────────
// Stylized hub-and-spoke map: USD (home) connects out to the 7
// corridor currencies, with an animated flowing dash suggesting
// money moving along each route.
const ROUTE_NODES = [
  { code: 'CAD', flag: '🇨🇦', x: 175, y: 120 },
  { code: 'GBP', flag: '🇬🇧', x: 370, y: 110 },
  { code: 'EUR', flag: '🇪🇺', x: 410, y: 150 },
  { code: 'AED', flag: '🇦🇪', x: 530, y: 210 },
  { code: 'INR', flag: '🇮🇳', x: 585, y: 240 },
  { code: 'SGD', flag: '🇸🇬', x: 650, y: 275 },
  { code: 'AUD', flag: '🇦🇺', x: 685, y: 330 },
];
const HUB = { code: 'USD', flag: '🇺🇸', x: 140, y: 230 };

// eslint-disable-next-line no-unused-vars -- kept for easy restore (abstract SVG version, superseded by WorldMapAllRoutes)
const WorldRouteMap = () => (
  <div className="rounded-3xl p-7" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
    <div className="flex items-center justify-between mb-4">
      <div>
        <h3 className="font-semibold text-xl m-0" style={{ color: TEXT }}>Your corridors</h3>
        <p className="text-sm mt-1 m-0" style={{ color: MUTED }}>Send from the US to 7 countries, direct.</p>
      </div>
    </div>
    <style>{`
      @keyframes routeFlow { to { stroke-dashoffset: -24; } }
      .route-line { stroke-dasharray: 6 6; animation: routeFlow 1.6s linear infinite; }
    `}</style>
    <svg viewBox="0 0 800 380" className="w-full" style={{ display: 'block' }}>
      {/* faint background dot grid to suggest a map, without literal geography */}
      {Array.from({ length: 12 }).map((_, row) =>
        Array.from({ length: 24 }).map((_, col) => (
          <circle key={`${row}-${col}`} cx={20 + col * 33} cy={20 + row * 30} r="1.2" fill={BORDER} />
        ))
      )}
      {ROUTE_NODES.map((n) => (
        <path key={`line-${n.code}`}
          d={`M${HUB.x},${HUB.y} Q${(HUB.x + n.x) / 2},${Math.min(HUB.y, n.y) - 40} ${n.x},${n.y}`}
          fill="none" stroke={SAGE} strokeOpacity="0.5" strokeWidth="1.5" className="route-line" />
      ))}
      {ROUTE_NODES.map((n) => (
        <g key={`node-${n.code}`}>
          <circle cx={n.x} cy={n.y} r="16" fill={CARD_ALT} stroke={SAGE} strokeWidth="1.5" />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14">{n.flag}</text>
          <text x={n.x} y={n.y + 32} textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>{n.code}</text>
        </g>
      ))}
      <g>
        <circle cx={HUB.x} cy={HUB.y} r="20" fill={SAGE_DIM} stroke={SAGE} strokeWidth="2" />
        <text x={HUB.x} y={HUB.y + 6} textAnchor="middle" fontSize="16">{HUB.flag}</text>
        <text x={HUB.x} y={HUB.y + 36} textAnchor="middle" fontSize="11" fontWeight="700" fill={TEXT}>{HUB.code}</text>
      </g>
    </svg>
  </div>
);

// ─── PRICE MATCH TEASER ─────────────────────────────────────────
// Disabled per request — replaced by WorldRouteMap below. Kept intact, not deleted.
// eslint-disable-next-line no-unused-vars -- kept for easy restore
const PriceMatchTeaser = ({ navigate }) => (
  <div className="rounded-3xl p-7 cursor-pointer" onClick={() => navigate('/pricematch')}
    style={{ background: CARD, border: `1px solid ${BORDER}` }}>
    <div className="flex items-center justify-between">
      <div>
        <h3 className="font-semibold text-xl m-0" style={{ color: TEXT }}>Price match</h3>
        <p className="text-sm mt-2 m-0" style={{ color: MUTED }}>Found a better rate somewhere else?</p>
        <p className="text-sm m-0" style={{ color: MUTED }}>Show us — we'll beat it, guaranteed.</p>
      </div>
      <div className="rounded-2xl px-5 py-3 flex-shrink-0 ml-4" style={{ background: CARD_ALT, border: `1px solid ${BORDER}` }}>
        <p className="font-semibold text-base m-0" style={{ color: SAGE }}>Beat my rate →</p>
      </div>
    </div>
  </div>
);

// ══════════════════════════════════════════════════════════════
// DESKTOP DASHBOARD — Monochrome Graphite
// ══════════════════════════════════════════════════════════════
const DashboardDesktopGraphite = ({ user, balance, limits, rates, loading, lastUpdated, currencies, navigate, setShowAddMoney, setShowAddRecipient, showProfile, setShowProfile, referral }) => (
  <div className="min-h-screen" style={{ background: PAGE, fontFamily: "'Sora', sans-serif" }}>

    {/* Header */}
    <div style={{ background: CARD, borderBottom: `1px solid ${BORDER}` }}>
      <div className="px-8 py-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-2xl font-semibold m-0 flex items-center gap-2" style={{ color: TEXT, letterSpacing: '-0.5px' }}>
              <img src={dravinaIcon} alt="Draviṇa" className="w-7 h-7 rounded-md" style={{ objectFit: 'cover' }}/> Draviṇa
            </p>
            <p className="text-xs mt-1 m-0" style={{ color: MUTED }}>Welcome back</p>
            <h1 className="text-xl font-semibold mt-0.5 m-0" style={{ color: TEXT }}>{user?.fullName || user?.name || 'Loading...'}</h1>
          </div>
          <div className="relative z-[9999]">
            <button onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 rounded-full px-4 py-2 cursor-pointer transition-all"
              style={{ background: CARD_ALT, border: `1px solid ${BORDER}` }}>
              <FaUserCircle size={22} color={SAGE} />
              <span className="font-semibold text-sm" style={{ color: TEXT }}>Profile</span>
            </button>
            {showProfile && (
              <div className="absolute right-0 top-14 w-80 rounded-2xl p-6 z-50"
                style={{ background: CARD, border: `1px solid ${BORDER}`, boxShadow: '0 12px 32px rgba(0,0,0,0.4)' }}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="rounded-full p-2.5" style={{ background: CARD_ALT, border: `1px solid ${BORDER}` }}>
                    <FaUserCircle size={30} color={SAGE}/>
                  </div>
                  <div>
                    <p className="font-semibold text-base m-0" style={{ color: TEXT }}>{user?.fullName || user?.name || '...'}</p>
                    <p className="text-sm m-0" style={{ color: MUTED }}>{user?.email || '...'}</p>
                  </div>
                </div>
                <hr className="mb-4" style={{ borderColor: BORDER }}/>
                <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: MUTED }}>Transfer limits</p>
                <div className="rounded-2xl p-4 mb-3" style={{ background: CARD_ALT }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs m-0" style={{ color: MUTED }}>Daily limit</p>
                      <p className="font-semibold text-lg m-0" style={{ color: TEXT }}>${limits.daily.used.toFixed(2)}</p>
                      <p className="text-xs m-0" style={{ color: MUTED }}>of ${limits.daily.limit.toLocaleString()} used</p>
                    </div>
                    <CircleProgress percentage={limits.daily.percentage} color={SAGE}/>
                  </div>
                </div>
                <div className="rounded-2xl p-4 mb-4" style={{ background: CARD_ALT }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs m-0" style={{ color: MUTED }}>Weekly limit</p>
                      <p className="font-semibold text-lg m-0" style={{ color: TEXT }}>${limits.weekly.used.toFixed(2)}</p>
                      <p className="text-xs m-0" style={{ color: MUTED }}>of ${limits.weekly.limit.toLocaleString()} used</p>
                    </div>
                    <CircleProgress percentage={limits.weekly.percentage} color={SAGE}/>
                  </div>
                </div>
                <button onClick={() => { setShowProfile(false); navigate('/accounts'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CARD_ALT, color: SAGE, border: `1px solid ${BORDER}` }}>
                  Manage bank accounts
                </button>
                <button onClick={() => { setShowProfile(false); navigate('/faq'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CARD_ALT, color: SAGE, border: `1px solid ${BORDER}` }}>
                  FAQ
                </button>
                <button onClick={() => { setShowProfile(false); navigate('/support'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CARD_ALT, color: SAGE, border: `1px solid ${BORDER}` }}>
                  Support
                </button>
                <button onClick={() => { setShowProfile(false); navigate('/settings'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CARD_ALT, color: SAGE, border: `1px solid ${BORDER}` }}>
                  Settings
                </button>
                <button onClick={() => { setShowProfile(false); navigate('/terms'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CARD_ALT, color: SAGE, border: `1px solid ${BORDER}` }}>
                  Terms & conditions
                </button>
                <button onClick={async () => { await logoutUser(); clearAccessToken(); localStorage.removeItem('user'); navigate('/'); }}
                  className="w-full py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all"
                  style={{ background: '#3a2222', color: '#e08a8a', border: '1px solid #4a2c2c' }}>
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Main Content */}
    <div className="px-8 py-8">
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1 flex flex-col gap-5">
          {/* WALLET BALANCE — disabled (direct-charge model like iOS). Kept for parity with DashboardDesktop.js. */}
          {/* Limits */}
          <div className="rounded-3xl p-6" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: MUTED }}>Transfer limits</p>
            <div className="flex justify-between items-center mb-4">
              <div><p className="text-sm m-0" style={{ color: MUTED }}>Daily</p><p className="font-semibold text-xl m-0" style={{ color: TEXT }}>${limits.daily.used.toFixed(2)} <span className="text-sm font-normal" style={{ color: MUTED }}>/ ${limits.daily.limit.toLocaleString()}</span></p></div>
              <CircleProgress percentage={limits.daily.percentage} color={SAGE}/>
            </div>
            <hr style={{ borderColor: BORDER, marginBottom: '16px' }}/>
            <div className="flex justify-between items-center">
              <div><p className="text-sm m-0" style={{ color: MUTED }}>Weekly</p><p className="font-semibold text-xl m-0" style={{ color: TEXT }}>${limits.weekly.used.toFixed(2)} <span className="text-sm font-normal" style={{ color: MUTED }}>/ ${limits.weekly.limit.toLocaleString()}</span></p></div>
              <CircleProgress percentage={limits.weekly.percentage} color={SAGE}/>
            </div>
          </div>
          <BannerCarousel navigate={navigate} referral={referral} />
          <ReferralBanner referral={referral} />
          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => navigate('/send')} className="py-4 rounded-2xl font-semibold text-sm cursor-pointer hover:-translate-y-0.5 transition-all"
              style={{ background: SAGE_DIM, color: '#f0f5f2', border: 'none', fontFamily: "'Sora', sans-serif" }}>Send money</button>
            <button onClick={() => navigate('/history')} className="py-4 rounded-2xl font-semibold text-sm cursor-pointer hover:-translate-y-0.5 transition-all"
              style={{ background: CARD, color: SAGE, border: `1px solid ${BORDER}`, fontFamily: "'Sora', sans-serif" }}>History</button>
          </div>
          <div className="rounded-2xl p-5 flex justify-between items-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <div>
              <p className="font-semibold text-base m-0" style={{ color: TEXT }}>Recipients</p>
              <p onClick={() => navigate('/recipients')} className="text-sm mt-1 m-0 cursor-pointer underline font-medium" style={{ color: SAGE }}>View all →</p>
            </div>
            <button onClick={() => setShowAddRecipient(true)} className="px-4 py-2.5 rounded-xl font-semibold text-sm cursor-pointer"
              style={{ background: SAGE_DIM, color: '#f0f5f2', border: 'none', fontFamily: "'Sora', sans-serif" }}>+ Add</button>
          </div>
        </div>

        <div className="col-span-2 flex flex-col gap-6">
          <PricePulse rates={rates} currencies={currencies} lastUpdated={lastUpdated} loading={loading} />
          {/* <PriceMatchTeaser navigate={navigate} /> -- disabled, replaced by real-geography route map */}
          {/* <WorldRouteMap /> -- abstract SVG version, kept intact, superseded by WorldMapAllRoutes below */}
          <WorldMapAllRoutes accent={SAGE} land={CARD_ALT} bg={CARD} border={BORDER} text={TEXT} muted={MUTED} />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 rounded-3xl px-8 py-6 flex flex-wrap justify-between items-center gap-4" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <div><p className="font-semibold text-base m-0 flex items-center gap-2" style={{ color: TEXT }}><img src={dravinaIcon} alt="Draviṇa" className="w-5 h-5 rounded" style={{ objectFit: 'cover' }}/> Draviṇa</p><p className="text-sm mt-1 m-0" style={{ color: MUTED }}>Send money globally, effortlessly.</p></div>
        <div className="text-center"><p className="text-sm m-0" style={{ color: MUTED }}>Write to us</p><p className="font-semibold text-sm m-0" style={{ color: SAGE }}>support@dravina.com</p></div>
        <div className="text-center">
          <p className="text-sm m-0" style={{ color: MUTED }}>Help center</p>
          <p onClick={() => navigate('/faq')} className="font-semibold text-sm m-0 cursor-pointer hover:underline" style={{ color: SAGE }}>FAQ →</p>
        </div>
        <div className="flex items-center gap-5">
          <FaLinkedin size={20} style={{ color: MUTED, cursor: 'pointer' }} onClick={() => window.open('https://linkedin.com/company/dravina', '_blank')}/>
          <FaTwitter size={20} style={{ color: MUTED, cursor: 'pointer' }} onClick={() => window.open('https://x.com/dravina', '_blank')}/>
          <FaInstagram size={20} style={{ color: MUTED, cursor: 'pointer' }} onClick={() => window.open('https://instagram.com/dravina', '_blank')}/>
        </div>
      </div>
    </div>
  </div>
);

export default DashboardDesktopGraphite;
