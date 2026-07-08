// ══════════════════════════════════════════════════════════════
// DASHBOARD DESKTOP — "Ivory Ledger" style
// Same layout/logic as DashboardDesktop.js, recolored: warm cream
// instead of navy/teal, brushed-gold accent, serif (Lora) numerals
// for balance-like figures. The original file is untouched and can
// be swapped back in Dashboard.js at any time.
// ══════════════════════════════════════════════════════════════
import { useState } from 'react';
import { FaUserCircle, FaLinkedin, FaTwitter, FaInstagram } from 'react-icons/fa';
import { logoutUser, clearAccessToken } from '../services/api';
import dravinaIcon from '../assets/dravina-icon.png';
import BannerCarousel from '../components/BannerCarousel';

const GOLD = '#8a6d2f';
const GOLD_BORDER = '#ddd3ba';
const INK = '#2b2718';
const MUTED = '#8a8370';
const CREAM = '#f7f3ea';
const SERIF = "'Lora', serif";

// ─── CIRCLE PROGRESS ─────────────────────────────────────────
const CircleProgress = ({ percentage, color, size = 60 }) => {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" className="flex-shrink-0">
      <circle cx="30" cy="30" r={radius} fill="none" stroke={GOLD_BORDER} strokeWidth="5" />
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
    <div className="rounded-2xl p-5 mb-3" style={{ background: '#fff', border: `1px solid ${GOLD_BORDER}` }}>
      <p className="font-bold m-0 text-base" style={{ color: INK }}>Refer & earn $25</p>
      <p className="text-xs m-0 mt-2 mb-3" style={{ color: MUTED }}>
        Share your code — you and your friend both get <strong style={{ color: GOLD }}>$25</strong>.
      </p>
      <button onClick={handleShare}
        className="w-full rounded-xl py-2.5 font-bold text-sm cursor-pointer transition-all duration-200"
        style={{ background: CREAM, color: GOLD, border: `1px solid ${GOLD_BORDER}` }}>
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
    <div className="rounded-3xl p-7" style={{ background: '#fff', border: `1px solid ${GOLD_BORDER}` }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-semibold text-xl m-0" style={{ color: INK }}>Rate trends</h3>
          <p className="text-sm mt-1 m-0" style={{ color: MUTED }}>7-day movement vs USD</p>
        </div>
        <div className="flex items-center gap-2 rounded-full px-3 py-1.5" style={{ background: CREAM }}>
          <span className="w-2 h-2 rounded-full" style={{ background: GOLD }}/>
          <span className="text-xs font-semibold" style={{ color: GOLD }}>Live</span>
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
                  style={{ background: CREAM, border: `1px solid ${GOLD_BORDER}`, width: '180px' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <span style={{ fontSize: '18px' }}>{item.flag}</span>
                    <div>
                      <p className="font-semibold text-sm m-0" style={{ color: INK }}>{item.code}</p>
                      <p className="text-xs m-0" style={{ color: MUTED }}>{item.name}</p>
                    </div>
                  </div>
                  <svg width="148" height="45" style={{ overflow: 'visible' }}>
                    <polyline points={points} fill="none" stroke={isUp ? GOLD : '#a34848'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx={(6/6)*140} cy={40 - ((item.trend[6].value - min) / (max - min || 1)) * 35} r="3" fill={isUp ? GOLD : '#a34848'}/>
                  </svg>
                  <div className="flex justify-between items-center mt-1">
                    <p className="font-semibold text-base m-0" style={{ color: INK, fontFamily: SERIF }}>{item.rate.toFixed(4)}</p>
                    <p className="text-xs font-semibold m-0" style={{ color: isUp ? GOLD : '#a34848' }}>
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

// ─── PRICE MATCH TEASER ───────────────────────────────────────
const PriceMatchTeaser = ({ navigate }) => (
  <div className="rounded-3xl p-7 cursor-pointer" onClick={() => navigate('/pricematch')}
    style={{ background: '#fff', border: `1px solid ${GOLD_BORDER}` }}>
    <div className="flex items-center justify-between">
      <div>
        <h3 className="font-semibold text-xl m-0" style={{ color: INK }}>Price match</h3>
        <p className="text-sm mt-2 m-0" style={{ color: MUTED }}>Found a better rate somewhere else?</p>
        <p className="text-sm m-0" style={{ color: MUTED }}>Show us — we'll beat it, guaranteed.</p>
      </div>
      <div className="rounded-2xl px-5 py-3 flex-shrink-0 ml-4" style={{ background: CREAM, border: `1px solid ${GOLD_BORDER}` }}>
        <p className="font-semibold text-base m-0" style={{ color: GOLD }}>Beat my rate →</p>
      </div>
    </div>
  </div>
);

// ══════════════════════════════════════════════════════════════
// DESKTOP DASHBOARD — Ivory Ledger
// ══════════════════════════════════════════════════════════════
const DashboardDesktopIvory = ({ user, balance, limits, rates, loading, lastUpdated, currencies, navigate, setShowAddMoney, setShowAddRecipient, showProfile, setShowProfile, referral }) => (
  <div className="min-h-screen" style={{ background: CREAM, fontFamily: "'Sora', sans-serif" }}>

    {/* Header */}
    <div style={{ background: '#fff', borderBottom: `1px solid ${GOLD_BORDER}` }}>
      <div className="px-8 py-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-2xl font-semibold m-0 flex items-center gap-2" style={{ color: INK, letterSpacing: '-0.5px' }}>
              <img src={dravinaIcon} alt="Draviṇa" className="w-7 h-7 rounded-md" style={{ objectFit: 'cover' }}/> Draviṇa
            </p>
            <p className="text-xs mt-1 m-0" style={{ color: MUTED }}>Welcome back</p>
            <h1 className="text-xl font-semibold mt-0.5 m-0" style={{ color: INK }}>{user?.fullName || user?.name || 'Loading...'}</h1>
          </div>
          <div className="relative z-[9999]">
            <button onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 rounded-full px-4 py-2 cursor-pointer transition-all"
              style={{ background: CREAM, border: `1px solid ${GOLD_BORDER}` }}>
              <FaUserCircle size={22} color={GOLD} />
              <span className="font-semibold text-sm" style={{ color: INK }}>Profile</span>
            </button>
            {showProfile && (
              <div className="absolute right-0 top-14 w-80 rounded-2xl p-6 z-50"
                style={{ background: '#fff', border: `1px solid ${GOLD_BORDER}`, boxShadow: '0 12px 32px rgba(43,39,24,0.12)' }}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="rounded-full p-2.5" style={{ background: CREAM, border: `1px solid ${GOLD_BORDER}` }}>
                    <FaUserCircle size={30} color={GOLD}/>
                  </div>
                  <div>
                    <p className="font-semibold text-base m-0" style={{ color: INK }}>{user?.fullName || user?.name || '...'}</p>
                    <p className="text-sm m-0" style={{ color: MUTED }}>{user?.email || '...'}</p>
                  </div>
                </div>
                <hr className="mb-4" style={{ borderColor: GOLD_BORDER }}/>
                <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: MUTED }}>Transfer limits</p>
                <div className="rounded-2xl p-4 mb-3" style={{ background: CREAM }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs m-0" style={{ color: MUTED }}>Daily limit</p>
                      <p className="font-semibold text-lg m-0" style={{ color: INK, fontFamily: SERIF }}>${limits.daily.used.toFixed(2)}</p>
                      <p className="text-xs m-0" style={{ color: MUTED }}>of ${limits.daily.limit.toLocaleString()} used</p>
                    </div>
                    <CircleProgress percentage={limits.daily.percentage} color={GOLD}/>
                  </div>
                </div>
                <div className="rounded-2xl p-4 mb-4" style={{ background: CREAM }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs m-0" style={{ color: MUTED }}>Weekly limit</p>
                      <p className="font-semibold text-lg m-0" style={{ color: INK, fontFamily: SERIF }}>${limits.weekly.used.toFixed(2)}</p>
                      <p className="text-xs m-0" style={{ color: MUTED }}>of ${limits.weekly.limit.toLocaleString()} used</p>
                    </div>
                    <CircleProgress percentage={limits.weekly.percentage} color={GOLD}/>
                  </div>
                </div>
                <button onClick={() => { setShowProfile(false); navigate('/accounts'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CREAM, color: GOLD, border: `1px solid ${GOLD_BORDER}` }}>
                  Manage bank accounts
                </button>
                <button onClick={() => { setShowProfile(false); navigate('/faq'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CREAM, color: GOLD, border: `1px solid ${GOLD_BORDER}` }}>
                  FAQ
                </button>
                <button onClick={() => { setShowProfile(false); navigate('/support'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CREAM, color: GOLD, border: `1px solid ${GOLD_BORDER}` }}>
                  Support
                </button>
                <button onClick={() => { setShowProfile(false); navigate('/settings'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CREAM, color: GOLD, border: `1px solid ${GOLD_BORDER}` }}>
                  Settings
                </button>
                <button onClick={() => { setShowProfile(false); navigate('/terms'); }}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mb-2"
                  style={{ background: CREAM, color: GOLD, border: `1px solid ${GOLD_BORDER}` }}>
                  Terms & conditions
                </button>
                <button onClick={async () => { await logoutUser(); clearAccessToken(); localStorage.removeItem('user'); navigate('/'); }}
                  className="w-full py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all"
                  style={{ background: '#fbeaea', color: '#a34848', border: '1px solid #edcccc' }}>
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
          <div className="rounded-3xl p-6" style={{ background: '#fff', border: `1px solid ${GOLD_BORDER}` }}>
            <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: MUTED }}>Transfer limits</p>
            <div className="flex justify-between items-center mb-4">
              <div><p className="text-sm m-0" style={{ color: MUTED }}>Daily</p><p className="font-semibold text-xl m-0" style={{ color: INK, fontFamily: SERIF }}>${limits.daily.used.toFixed(2)} <span className="text-sm font-normal" style={{ color: MUTED, fontFamily: "'Sora', sans-serif" }}>/ ${limits.daily.limit.toLocaleString()}</span></p></div>
              <CircleProgress percentage={limits.daily.percentage} color={GOLD}/>
            </div>
            <hr style={{ borderColor: GOLD_BORDER, marginBottom: '16px' }}/>
            <div className="flex justify-between items-center">
              <div><p className="text-sm m-0" style={{ color: MUTED }}>Weekly</p><p className="font-semibold text-xl m-0" style={{ color: INK, fontFamily: SERIF }}>${limits.weekly.used.toFixed(2)} <span className="text-sm font-normal" style={{ color: MUTED, fontFamily: "'Sora', sans-serif" }}>/ ${limits.weekly.limit.toLocaleString()}</span></p></div>
              <CircleProgress percentage={limits.weekly.percentage} color={GOLD}/>
            </div>
          </div>
          <BannerCarousel navigate={navigate} referral={referral} />
          <ReferralBanner referral={referral} />
          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => navigate('/send')} className="py-4 rounded-2xl font-semibold text-sm cursor-pointer hover:-translate-y-0.5 transition-all"
              style={{ background: INK, color: '#f3ede0', border: 'none', fontFamily: "'Sora', sans-serif" }}>Send money</button>
            <button onClick={() => navigate('/history')} className="py-4 rounded-2xl font-semibold text-sm cursor-pointer hover:-translate-y-0.5 transition-all"
              style={{ background: '#fff', color: GOLD, border: `1px solid ${GOLD_BORDER}`, fontFamily: "'Sora', sans-serif" }}>History</button>
          </div>
          <div className="rounded-2xl p-5 flex justify-between items-center" style={{ background: '#fff', border: `1px solid ${GOLD_BORDER}` }}>
            <div>
              <p className="font-semibold text-base m-0" style={{ color: INK }}>Recipients</p>
              <p onClick={() => navigate('/recipients')} className="text-sm mt-1 m-0 cursor-pointer underline font-medium" style={{ color: GOLD }}>View all →</p>
            </div>
            <button onClick={() => setShowAddRecipient(true)} className="px-4 py-2.5 rounded-xl font-semibold text-sm cursor-pointer"
              style={{ background: INK, color: '#f3ede0', border: 'none', fontFamily: "'Sora', sans-serif" }}>+ Add</button>
          </div>
        </div>

        <div className="col-span-2 flex flex-col gap-6">
          <PricePulse rates={rates} currencies={currencies} lastUpdated={lastUpdated} loading={loading} />
          <PriceMatchTeaser navigate={navigate} />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 rounded-3xl px-8 py-6 flex flex-wrap justify-between items-center gap-4" style={{ background: '#fff', border: `1px solid ${GOLD_BORDER}` }}>
        <div><p className="font-semibold text-base m-0 flex items-center gap-2" style={{ color: INK }}><img src={dravinaIcon} alt="Draviṇa" className="w-5 h-5 rounded" style={{ objectFit: 'cover' }}/> Draviṇa</p><p className="text-sm mt-1 m-0" style={{ color: MUTED }}>Send money globally, effortlessly.</p></div>
        <div className="text-center"><p className="text-sm m-0" style={{ color: MUTED }}>Write to us</p><p className="font-semibold text-sm m-0" style={{ color: GOLD }}>support@dravina.com</p></div>
        <div className="text-center">
          <p className="text-sm m-0" style={{ color: MUTED }}>Help center</p>
          <p onClick={() => navigate('/faq')} className="font-semibold text-sm m-0 cursor-pointer hover:underline" style={{ color: GOLD }}>FAQ →</p>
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

export default DashboardDesktopIvory;
