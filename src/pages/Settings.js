import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPreferences, updatePreference } from '../services/api';

// ─── TOGGLE ROW ───────────────────────────────────────────────
const ToggleRow = ({ title, subtitle, checked, onChange }) => (
  <div className="flex items-center justify-between py-4" style={{ borderBottom: '1px solid #f0f0f0' }}>
    <div className="pr-4">
      <p className="font-semibold text-sm m-0" style={{ color: '#1a1a2e' }}>{title}</p>
      {subtitle && <p className="text-xs m-0 mt-0.5" style={{ color: '#888' }}>{subtitle}</p>}
    </div>
    <button onClick={() => onChange(!checked)}
      className="relative flex-shrink-0 border-none cursor-pointer"
      style={{
        width: '46px', height: '26px', borderRadius: '999px',
        background: checked ? 'linear-gradient(135deg, #0f4c81, #1a7a6e)' : '#e0e0e0',
        transition: 'background 0.2s',
      }}>
      <span style={{
        position: 'absolute', top: '3px', left: checked ? '23px' : '3px',
        width: '20px', height: '20px', borderRadius: '50%', background: 'white',
        transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
      }} />
    </button>
  </div>
);

function Settings() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [whatsappEnabled, setWhatsappEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getPreferences();
        setPushEnabled(data.pushEnabled);
        setWhatsappEnabled(data.whatsappEnabled);
        setEmailEnabled(data.emailEnabled);
      } catch {} finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleToggle = async (type, value, setter) => {
    setter(value); // optimistic update
    try {
      await updatePreference(type, value);
    } catch {
      setter(!value); // revert on failure
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#f7f8fc', fontFamily: "'Sora', sans-serif" }}>
      {/* ── HEADER ── */}
      <div style={{ background: 'linear-gradient(135deg, #0f4c81 0%, #1a7a6e 100%)' }}>
        <div className="max-w-2xl mx-auto px-5 md:px-8 py-5 flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')}
            className="rounded-xl px-3 py-2 text-white text-lg border-none cursor-pointer hover:bg-white/25 transition-all"
            style={{ background: 'rgba(255,255,255,0.15)' }}>←</button>
          <div>
            <h1 className="text-white font-extrabold text-xl m-0">Settings</h1>
            <p className="text-sm m-0" style={{ color: 'rgba(255,255,255,0.7)' }}>Manage your notification preferences</p>
          </div>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="max-w-2xl mx-auto px-5 md:px-8 py-6 md:py-8">
        {loading ? (
          <p className="text-sm text-center py-8" style={{ color: '#888' }}>Loading preferences...</p>
        ) : (
          <div className="bg-white rounded-2xl p-5" style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#0f4c81' }}>Notifications</p>
            <ToggleRow
              title="Push Notifications"
              subtitle="Be sure to also enable notifications in your browser settings."
              checked={pushEnabled}
              onChange={(v) => handleToggle('push', v, setPushEnabled)}
            />
            <ToggleRow
              title="WhatsApp"
              checked={whatsappEnabled}
              onChange={(v) => handleToggle('whatsapp', v, setWhatsappEnabled)}
            />
            <ToggleRow
              title="Emails"
              checked={emailEnabled}
              onChange={(v) => handleToggle('email', v, setEmailEnabled)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default Settings;
