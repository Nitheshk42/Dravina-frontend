import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getRecipients, getRates, getSavedPaymentMethods, createPaymentIntent, confirmPayment } from '../services/api';
// import { getAccounts } from '../services/api'; // ── WALLET/BANK-ACCOUNT MODEL — disabled ──
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import WorldMap from '../components/WorldMap';
import { detectUserCurrency } from '../utils/detectLocation';
import AddRecipientModal from '../components/AddRecipientModal';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_KEY);

// ─── DIRECT-CHARGE MODEL (like iOS) ──────────────────────────
// Instead of a wallet balance, Send Money now charges a saved
// card/bank account (via Stripe) directly at confirm time,
// matching the iOS app. Inline form to add a new payment method
// when the user has none saved yet.
function AddCardInline({ onSaved, onCancel }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!stripe || !elements) return;
    setLoading(true);
    setError('');
    try {
      // $1 nominal intent just to attach + save the payment method
      const { data } = await createPaymentIntent({ amount: 1.0, currency: 'usd' });
      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: { card: elements.getElement(CardElement) },
      });
      if (result.error) {
        setError(result.error.message);
        setLoading(false);
        return;
      }
      await confirmPayment({ paymentIntentId: result.paymentIntent.id, amount: 1.0 });
      const methodsRes = await getSavedPaymentMethods();
      onSaved(methodsRes.data.paymentMethods || []);
    } catch (err) {
      setError('Could not save card. Please try again!');
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl p-4 mt-3" style={{ border: '2px dashed #d0d0d0' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#888' }}>Card Details</p>
      <div style={{ border: '2px solid #e0e0e0', borderRadius: '12px', padding: '14px', marginBottom: '12px' }}>
        <CardElement options={{ hidePostalCode: true, style: { base: { fontSize: '15px', color: '#1a1a2e', fontFamily: 'Sora, sans-serif', '::placeholder': { color: '#aaa' } } } }} />
      </div>
      {error && <p className="text-xs mb-2" style={{ color: '#e74c3c' }}>❌ {error}</p>}
      <div className="flex gap-2">
        <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl text-sm font-semibold border-none cursor-pointer" style={{ background: '#f0f0f0', color: '#888' }}>Cancel</button>
        <button onClick={handleSave} disabled={loading || !stripe} className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white border-none cursor-pointer"
          style={{ background: loading ? '#ccc' : 'linear-gradient(135deg, #0f4c81, #1a7a6e)' }}>
          {loading ? 'Saving...' : 'Save Card'}
        </button>
      </div>
    </div>
  );
}



const FLAT_FEE = 0.99;

const styles = `
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  .spinner { animation: spin 1s linear infinite; }
`;

const countries = [
  { code:'GBP', name:'United Kingdom', flag:'🇬🇧', currency:'British Pound', delivery:'1-2 hours' },
  { code:'EUR', name:'Europe', flag:'🇪🇺', currency:'Euro', delivery:'1-2 hours' },
  { code:'INR', name:'India', flag:'🇮🇳', currency:'Indian Rupee', delivery:'Instant' },
  { code:'AUD', name:'Australia', flag:'🇦🇺', currency:'Australian Dollar', delivery:'2-3 hours' },
  { code:'CAD', name:'Canada', flag:'🇨🇦', currency:'Canadian Dollar', delivery:'2-3 hours' },
  { code:'SGD', name:'Singapore', flag:'🇸🇬', currency:'Singapore Dollar', delivery:'1-2 hours' },
  { code:'AED', name:'UAE', flag:'🇦🇪', currency:'UAE Dirham', delivery:'Instant' },
];

const currencies = [
  {code:'USD',flag:'🇺🇸'},{code:'INR',flag:'🇮🇳'},{code:'GBP',flag:'🇬🇧'},
  {code:'EUR',flag:'🇪🇺'},{code:'AUD',flag:'🇦🇺'},{code:'CAD',flag:'🇨🇦'},
  {code:'SGD',flag:'🇸🇬'},{code:'AED',flag:'🇦🇪'},
];

function SendMoney() {
  const navigate = useNavigate();
  const location = useLocation();
  const preselectedRecipient = location.state?.recipient || null;
  const [amount, setAmount] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [apiStatus, setApiStatus] = useState('Getting best exchange rates for you...');
  const [selectedRecipient, setSelectedRecipient] = useState(preselectedRecipient);
  const [recipients, setRecipients] = useState([]);
  const [ userCurrencyCode, setUserCurrencyCode ] = useState('USD');
  // ── WALLET/BANK-ACCOUNT MODEL — disabled in favor of direct card charge (like iOS) ──
  // const [accounts, setAccounts] = useState([]);
  // const [ selectedAccount, setSelectedAccount ] = useState(null);

  // ── DIRECT-CHARGE MODEL: saved Stripe payment methods ──
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState('');
  const [showAddCard, setShowAddCard] = useState(false);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [showAddRecipient, setShowAddRecipient] = useState(false);

// 3. Add useEffect inside SendMoney function
useEffect(() => {
  const detect = async () => {
    const detected = await detectUserCurrency();
    setUserCurrencyCode(detected.code);
  };
  detect();
}, []);

// ── WALLET/BANK-ACCOUNT MODEL — disabled in favor of direct card charge (like iOS) ──
// useEffect(() => {
//   const fetchAccounts = async () => {
//     try {
//       const response = await getAccounts();
//       setAccounts(response.data.accounts || []);
//     } catch {}
//   };
//   fetchAccounts();
// }, []);

  const fetchPaymentMethods = async () => {
    try {
      const response = await getSavedPaymentMethods();
      const methods = response.data.paymentMethods || [];
      setPaymentMethods(methods);
      if (methods.length > 0) setSelectedPaymentMethodId(methods[0].id);
    } catch {} finally {
      setLoadingMethods(false);
    }
  };

  useEffect(() => { fetchPaymentMethods(); }, []);

  useEffect(() => {
  const fetchRates = async () => {
    try {
      setApiStatus('Getting best exchange rates for you...');
      const response = await getRates();
      setRates(response.data.rates);
    } catch {
      setApiStatus('Using cached rates');
      setRates({ GBP:0.79, EUR:0.92, INR:83.12, AUD:1.53, CAD:1.36, SGD:1.34, AED:3.67, USD:1 });
    } finally {
      setLoading(false);
    }
  };
  fetchRates();
}, []);

  const fetchRecipients = async () => {
    try {
      const response = await getRecipients();
      setRecipients(response.data.recipients);
      return response.data.recipients;
    } catch { return []; }
  };

  useEffect(() => { fetchRecipients(); }, []);

  const amountNumber = parseFloat(amount) || 0;
  const amountAfterFee = amountNumber - FLAT_FEE;
  const recipientGets = amountAfterFee > 0
    ? (amountAfterFee * (rates[selectedCountry.code] || 0)).toFixed(2) : '0.00';
  const exchangeRate = rates[selectedCountry.code]
    ? rates[selectedCountry.code].toFixed(4) : '...';

  const handleContinue = () => {
    if (!amount || amountNumber <= FLAT_FEE) {
      alert(`Amount must be greater than $${FLAT_FEE} to cover the fee!`); return;
    }
    if (!selectedRecipient) {
      alert('Please select or add a recipient!'); return;
    }
    if (!selectedPaymentMethodId) {
      alert('Please select or add a card/bank to pay with!'); return;
    }
  navigate('/confirm', {
  state: {
    amount: amountNumber, fee: FLAT_FEE,
    amountAfterFee: amountAfterFee.toFixed(2),
    recipientGets, exchangeRate,
    country: selectedCountry,
    recipient: selectedRecipient,
    // account: selectedAccount, // ── WALLET/BANK-ACCOUNT MODEL — disabled ──
    paymentMethodId: selectedPaymentMethodId,
  }
});
  };

  return (
    <div className="min-h-screen" style={{background:'#f7f8fc', fontFamily:"'Sora', sans-serif"}}>
      <style>{styles}</style>

      {/* ── LOADING ── */}
      {loading && (
        <div className="fixed inset-0 flex flex-col items-center justify-center z-50"
          style={{background:'linear-gradient(135deg, #0f4c81, #1a7a6e)'}}>
          <div className="w-16 h-16 rounded-full mb-6 spinner"
            style={{border:'4px solid rgba(255,255,255,0.2)', borderTop:'4px solid white'}}/>
          <p className="text-5xl mb-3">🌍</p>
          <p className="text-white font-bold text-lg mb-2 text-center px-8">{apiStatus}</p>
          <p className="text-sm" style={{color:'rgba(255,255,255,0.6)'}}>Powered by live market data</p>
        </div>
      )}

      {/* ── HEADER ── */}
      <div style={{background:'linear-gradient(135deg, #0f4c81 0%, #1a7a6e 100%)'}}>
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-5 flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')}
            className="rounded-xl px-3 py-2 text-white text-lg border-none cursor-pointer hover:bg-white/25 transition-all"
            style={{background:'rgba(255,255,255,0.15)'}}>←</button>
          <div>
            <h1 className="text-white font-extrabold text-xl m-0">Send Money</h1>
            <p className="text-sm m-0" style={{color:'rgba(255,255,255,0.7)'}}>Fast & secure international transfers</p>
          </div>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {/* World Map — desktop only */}
        <div className="hidden lg:block">
          <WorldMap selectedCountry={selectedCountry?.name} recipientCountry={selectedRecipient?.country}/>
        </div>

        {/* Form */}
        <div className="flex flex-col gap-4">

          {/* ── RECIPIENT + BANK ACCOUNT SIDE BY SIDE ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Send To */}
            <div className="bg-white rounded-2xl p-5" style={{boxShadow:'0 4px 20px rgba(0,0,0,0.06)'}}>
              <p className="font-bold text-base m-0 mb-3" style={{color:'#1a1a2e'}}>👤 Send To</p>
              <select value={selectedRecipient?.id || ''}
                onChange={e => {
                  if (e.target.value === '__add_new__') { setShowAddRecipient(true); return; }
                  setSelectedRecipient(recipients.find(r => r.id === e.target.value) || null);
                }}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none mb-3"
                style={{border:'2px solid #e0e0e0', color:'#1a1a2e', fontFamily:"'Sora', sans-serif", boxSizing:'border-box'}}>
                <option value="">Select a recipient...</option>
                {recipients.map(r => <option key={r.id} value={r.id}>{r.fullName} — {r.country}</option>)}
                <option value="__add_new__">+ Add New Recipient</option>
              </select>
              {selectedRecipient ? (
                <div className="rounded-2xl p-4 flex items-center gap-3" style={{background:'#f0f7ff'}}>
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                    style={{background:'linear-gradient(135deg, #0f4c81, #1a7a6e)'}}>
                    {selectedRecipient.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-sm m-0" style={{color:'#1a1a2e'}}>{selectedRecipient.fullName}</p>
                    <p className="text-xs m-0 mt-0.5" style={{color:'#888'}}>{selectedRecipient.country} · {selectedRecipient.bankAccount}</p>
                  </div>
                </div>
              ) : (
                <button onClick={() => setShowAddRecipient(true)}
                  className="w-full py-3 rounded-xl text-sm font-bold border-none cursor-pointer"
                  style={{background:'#f0f7ff', color:'#0f4c81', fontFamily:"'Sora', sans-serif"}}>
                  + Add New Recipient
                </button>
              )}
            </div>

            {showAddRecipient && (
              <AddRecipientModal
                onClose={() => setShowAddRecipient(false)}
                onSuccess={async (newRecipient) => {
                  const updated = await fetchRecipients();
                  const match = updated.find(r => r.id === newRecipient.id) || newRecipient;
                  setSelectedRecipient(match);
                  setShowAddRecipient(false);
                }}
              />
            )}

            {/* Pay With — direct-charge model (like iOS): saved Stripe card/bank, charged at confirm time */}
            <div className="bg-white rounded-2xl p-5" style={{boxShadow:'0 4px 20px rgba(0,0,0,0.06)'}}>
              <p className="font-bold text-base m-0 mb-3" style={{color:'#1a1a2e'}}>💳 Pay With</p>
              {loadingMethods ? (
                <p className="text-sm" style={{color:'#888'}}>Loading payment methods...</p>
              ) : paymentMethods.length > 0 && !showAddCard ? (
                <>
                  <select value={selectedPaymentMethodId}
                    onChange={e => setSelectedPaymentMethodId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none mb-3"
                    style={{border:'2px solid #e0e0e0', color:'#1a1a2e', fontFamily:"'Sora', sans-serif", boxSizing:'border-box'}}>
                    {paymentMethods.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.type === 'card' ? `${(m.brand || 'Card')} •••• ${m.last4}` : `${m.bankName || 'Bank'} •••• ${m.last4}`}
                      </option>
                    ))}
                  </select>
                  <button onClick={() => setShowAddCard(true)}
                    className="text-sm font-semibold border-none bg-transparent cursor-pointer p-0" style={{color:'#0f4c81'}}>
                    + Add another card
                  </button>
                </>
              ) : (
                <>
                  {paymentMethods.length === 0 && (
                    <p className="text-sm mb-2" style={{color:'#888'}}>No saved cards yet — add one to send money.</p>
                  )}
                  <Elements stripe={stripePromise}>
                    <AddCardInline
                      onSaved={(methods) => {
                        setPaymentMethods(methods);
                        if (methods.length > 0) setSelectedPaymentMethodId(methods[methods.length - 1].id);
                        setShowAddCard(false);
                      }}
                      onCancel={() => setShowAddCard(false)}
                    />
                  </Elements>
                </>
              )}
            </div>
          </div>

          {/* You Send */}
          <div className="bg-white rounded-2xl p-5" style={{boxShadow:'0 4px 20px rgba(0,0,0,0.06)'}}>
            <label className="text-xs font-semibold uppercase tracking-widest" style={{color:'#888'}}>You Send</label>
            <div className="flex items-center gap-3 rounded-2xl px-5 py-4 mt-2" style={{border:'2px solid #f0f0f0'}}>
              <span className="text-2xl">
                  {currencies.find(c => c.code === userCurrencyCode)?.flag || '🇺🇸'}
                </span>
                <span className="font-bold text-base" style={{color:'#0f4c81'}}>{userCurrencyCode}</span>
              <span style={{color:'#ddd', fontSize:'20px'}}>|</span>
              <input type="number" placeholder="Enter amount" value={amount}
                onChange={e => setAmount(e.target.value)}
                className="border-none outline-none font-extrabold flex-1 bg-transparent"
                style={{fontSize:'clamp(18px, 3vw, 24px)', color:'#1a1a2e', fontFamily:"'Sora', sans-serif"}}/>
            </div>
          </div>

          {/* Fee Info */}
          <div className="bg-white rounded-2xl p-5" style={{boxShadow:'0 4px 20px rgba(0,0,0,0.06)'}}>
            {[
              {label:'Transfer Fee', value:`- $${FLAT_FEE}`},
              {label:'Exchange Rate', value:`1 USD = ${loading ? '...' : exchangeRate} ${selectedCountry.code}`},
              {label:'Estimated Delivery', value:`⚡ ${selectedCountry.delivery}`, teal:true},
            ].map((item, i) => (
              <div key={i} className={`flex justify-between ${i < 2 ? 'mb-3' : ''}`}>
                <span className="text-sm" style={{color:'#888'}}>{item.label}</span>
                <span className="text-sm font-semibold" style={{color: item.teal ? '#1a7a6e' : '#1a1a2e'}}>{item.value}</span>
              </div>
            ))}
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <div className="rounded-full px-4 py-2.5 text-xl" style={{background:'linear-gradient(135deg, #0f4c81, #1a7a6e)'}}>↕️</div>
          </div>

          {/* Recipient Gets */}
          <div className="bg-white rounded-2xl p-5" style={{boxShadow:'0 4px 20px rgba(0,0,0,0.06)'}}>
            <label className="text-xs font-semibold uppercase tracking-widest" style={{color:'#888'}}>Recipient Gets</label>
            <div className="rounded-2xl px-5 py-4 mt-2" style={{border:'2px solid #f0f0f0'}}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{selectedCountry.flag}</span>
                <select value={selectedCountry.code}
                  onChange={e => setSelectedCountry(countries.find(c => c.code === e.target.value))}
                  className="border-none outline-none font-bold text-base flex-1 bg-transparent cursor-pointer"
                  style={{color:'#1a1a2e', fontFamily:"'Sora', sans-serif"}}>
                  {countries.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name} — {c.currency}</option>)}
                </select>
              </div>
              <div className="rounded-xl px-4 py-3 flex justify-between items-center"
                style={{background:'linear-gradient(135deg, #0f4c81, #1a7a6e)'}}>
                <span className="text-sm" style={{color:'rgba(255,255,255,0.8)'}}>They receive</span>
                <span className="text-white font-extrabold" style={{fontSize:'clamp(18px, 2.5vw, 24px)'}}>
                  {recipientGets} {selectedCountry.code}
                </span>
              </div>
            </div>
          </div>

          {/* Continue */}
          <button onClick={handleContinue}
            className="w-full py-5 rounded-2xl text-white font-bold text-base border-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5 mb-8"
            style={{background:'linear-gradient(135deg, #0f4c81, #1a7a6e)', fontFamily:"'Sora', sans-serif", boxShadow:'0 8px 24px rgba(15,76,129,0.3)'}}>
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
}


export default SendMoney;