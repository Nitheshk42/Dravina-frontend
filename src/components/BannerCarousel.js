import { useState, useEffect } from 'react';

// ─── ROTATING OFFER BANNERS (ported from iOS bannersSection) ─────────
// iOS auto-rotates 3 tappable promo cards every 4s in a TabView.
// This mirrors that: same 3 offers, same 4s interval, same tap actions.
const buildSlides = (navigate, referral) => [
  {
    badge: 'REFER & EARN', icon: '🎁', gradient: 'linear-gradient(135deg, #0f4c81, #1a1a2e)',
    title: 'Invite classmates, get $25',
    subtitle: 'Both you and your friend earn $25',
    action: () => {
      const link = `${window.location.origin}/#/signup?ref=${(referral?.referralCode || '').trim()}`;
      if (navigator.share) {
        navigator.share({ title: '🌍 Join Draviṇa!', url: link }).catch(() => {});
      } else {
        navigator.clipboard.writeText(link);
        alert('Referral link copied!');
      }
    },
  },
  {
    badge: 'WEEKEND DEAL', icon: '⭐', gradient: 'linear-gradient(135deg, #e67e22, #1a1a2e)',
    title: 'Zero fee this weekend!',
    subtitle: 'Send money free until Sunday',
    action: () => navigate('/send'),
  },
  {
    badge: 'NEW', icon: '✈️', gradient: 'linear-gradient(135deg, #1a7a6e, #1a1a2e)',
    title: 'New: Send to UAE',
    subtitle: 'Instant transfers to UAE now live',
    action: () => navigate('/send'),
  },
];

function BannerCarousel({ navigate, referral }) {
  const slides = buildSlides(navigate, referral);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex(i => (i + 1) % slides.length), 4000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const slide = slides[index];

  return (
    <div className="mb-5">
      <div onClick={slide.action}
        className="rounded-2xl p-5 flex items-center justify-between cursor-pointer transition-all duration-300"
        style={{ background: slide.gradient, minHeight: '96px' }}>
        <div>
          <span className="inline-block font-bold tracking-widest px-2 py-1 rounded-full mb-2"
            style={{ background: 'rgba(255,255,255,0.25)', color: 'white', fontSize: '9px' }}>
            {slide.badge}
          </span>
          <p className="font-extrabold text-white m-0 text-base">{slide.title}</p>
          <p className="text-xs m-0 mt-1" style={{ color: 'rgba(255,255,255,0.75)' }}>{slide.subtitle}</p>
        </div>
        <span className="text-3xl opacity-70 flex-shrink-0 ml-3">{slide.icon}</span>
      </div>
      <div className="flex justify-center gap-1.5 mt-2">
        {slides.map((_, i) => (
          <div key={i} className="rounded-full transition-all duration-300"
            style={{ width: i === index ? '16px' : '6px', height: '6px', background: i === index ? '#4ecdc4' : 'rgba(120,120,140,0.3)' }} />
        ))}
      </div>
    </div>
  );
}

export default BannerCarousel;
