import { useNavigate } from 'react-router-dom';
import { FaLinkedin, FaInstagram, FaTwitter } from 'react-icons/fa';

// ─── SUPPORT ROW ──────────────────────────────────────────────
const SupportRow = ({ icon, title, subtitle, onClick }) => (
  <div onClick={onClick}
    className="bg-white rounded-2xl p-5 flex items-center gap-4 cursor-pointer transition-all hover:-translate-y-0.5"
    style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
      style={{ background: 'rgba(15,76,129,0.08)' }}>
      {icon}
    </div>
    <div className="flex-1">
      <p className="font-bold text-base m-0" style={{ color: '#1a1a2e' }}>{title}</p>
      <p className="text-sm m-0 mt-0.5" style={{ color: '#888' }}>{subtitle}</p>
    </div>
    <span className="text-lg" style={{ color: '#ccc' }}>›</span>
  </div>
);

function Support() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: '#f7f8fc', fontFamily: "'Sora', sans-serif" }}>
      {/* ── HEADER ── */}
      <div style={{ background: 'linear-gradient(135deg, #0f4c81 0%, #1a7a6e 100%)' }}>
        <div className="max-w-2xl mx-auto px-5 md:px-8 py-5 flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')}
            className="rounded-xl px-3 py-2 text-white text-lg border-none cursor-pointer hover:bg-white/25 transition-all"
            style={{ background: 'rgba(255,255,255,0.15)' }}>←</button>
          <div>
            <h1 className="text-white font-extrabold text-xl m-0">Support</h1>
            <p className="text-sm m-0" style={{ color: 'rgba(255,255,255,0.7)' }}>How can we help?</p>
          </div>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="max-w-2xl mx-auto px-5 md:px-8 py-6 md:py-8 flex flex-col gap-3">
        <SupportRow icon="❓" title="FAQ" subtitle="Find answers to common questions"
          onClick={() => navigate('/faq')} />
        <SupportRow icon="💬" title="WhatsApp Support" subtitle="Message us on WhatsApp"
          onClick={() => window.open('https://wa.me/3364050789?text=Hi%20Dravina%20Support', '_blank')} />
        <SupportRow icon="✉️" title="Email Support" subtitle="support@dravina.com"
          onClick={() => { window.location.href = 'mailto:support@dravina.com'; }} />

        {/* Social */}
        <div className="mt-6 text-center">
          <p className="text-sm mb-4" style={{ color: '#888' }}>Follow us on social media</p>
          <div className="flex justify-center gap-4">
            <a href="https://linkedin.com/company/dravina" target="_blank" rel="noreferrer"
              className="w-12 h-12 rounded-full flex items-center justify-center bg-white"
              style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.06)', color: '#0077b5' }}>
              <FaLinkedin size={20} />
            </a>
            <a href="https://instagram.com/dravina" target="_blank" rel="noreferrer"
              className="w-12 h-12 rounded-full flex items-center justify-center bg-white"
              style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.06)', color: '#e1306c' }}>
              <FaInstagram size={20} />
            </a>
            <a href="https://x.com/dravina" target="_blank" rel="noreferrer"
              className="w-12 h-12 rounded-full flex items-center justify-center bg-white"
              style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.06)', color: '#1a1a2e' }}>
              <FaTwitter size={20} />
            </a>
          </div>
        </div>

        <p className="text-center text-xs mt-8" style={{ color: '#bbb' }}>© 2026 Draviṇa. All rights reserved.</p>
      </div>
    </div>
  );
}

export default Support;
