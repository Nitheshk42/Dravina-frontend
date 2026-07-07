import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── SECTIONS — ported verbatim from iOS (termsAndConditions.swift) ──
const sections = [
  {
    title: '1. Acceptance of Terms',
    icon: '🛡️',
    content: `By downloading, accessing, or using the Draviṇa application ("App"), you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, do not use the App.

You must be at least 18 years of age and a legal resident of the United States to use our services. By using the App, you represent and warrant that you meet these eligibility requirements.

We reserve the right to modify these Terms at any time. Continued use of the App after any changes constitutes your acceptance of the revised Terms.`,
  },
  {
    title: '2. Account Registration & KYC',
    icon: '🪪',
    content: `To use Draviṇa's money transfer services, you must create an account and complete our Know Your Customer (KYC) verification process. This includes providing your full legal name, date of birth, Social Security Number (SSN), a valid government-issued photo ID, and a selfie for identity verification.

You agree to provide accurate, current, and complete information during registration. You are responsible for maintaining the confidentiality of your account credentials, including your passcode. Any activity under your account is your responsibility.

We reserve the right to suspend or terminate your account if any information provided is found to be inaccurate, incomplete, or fraudulent.`,
  },
  {
    title: '3. Money Transfer Services',
    icon: '📨',
    content: `Draviṇa enables you to send international money transfers from the United States to supported countries including India, United Kingdom, Europe, Australia, Canada, Singapore, and the UAE.

Transfer limits: Daily limit of $5,000 and weekly limit of $20,000 per user, subject to change based on your verification level and applicable regulations.

Exchange rates displayed in the App are mid-market rates sourced from real-time data. Rates are locked at the time of transfer confirmation and may differ from rates shown at other times.

A flat fee of $0.99 is charged per transfer. No hidden fees or exchange rate markups are applied. We will always show you the total cost before you confirm a transaction.

Transfers are typically processed within minutes, but delivery times may vary depending on the destination country, recipient bank, and regulatory requirements.`,
  },
  {
    title: '4. Payment Methods & Stripe',
    icon: '💳',
    content: `Draviṇa uses Stripe, Inc. as our payment processing partner. When you add a payment method (credit card, debit card, or bank account), your payment information is securely stored and processed by Stripe in accordance with PCI-DSS Level 1 compliance standards.

Draviṇa does not store your full card numbers or bank account details on our servers. By adding a payment method, you also agree to Stripe's Terms of Service and Privacy Policy.

You authorize Draviṇa to charge your selected payment method for any transfers you initiate. If a payment fails or is reversed, we reserve the right to suspend your transfer and seek recovery of funds.`,
  },
  {
    title: '5. Refunds & Cancellations',
    icon: '↩️',
    content: `You may request a cancellation of a transfer before it has been completed and delivered to the recipient. Once a transfer is completed, it cannot be reversed.

If a transfer fails due to incorrect recipient details provided by you, Draviṇa will make reasonable efforts to recover the funds. However, we cannot guarantee recovery and are not liable for losses resulting from incorrect information.

Refunds for eligible cancellations will be processed within 5–10 business days to your original payment method. Transfer fees are non-refundable once a transfer has been initiated.`,
  },
  {
    title: '6. Prohibited Activities',
    icon: '⛔',
    content: `You agree not to use Draviṇa for any unlawful purpose or in violation of any applicable laws, including but not limited to anti-money laundering (AML) and counter-terrorism financing (CTF) regulations.

Prohibited activities include: money laundering or terrorist financing, fraud or identity theft, transfers to or from sanctioned countries or individuals, structuring transactions to evade reporting requirements, using the App for commercial or business payments without authorization, and any activity that violates OFAC sanctions or FinCEN regulations.

Draviṇa screens all transactions against government sanctions lists, including the U.S. Treasury Department's OFAC list. Transactions may be delayed, frozen, or rejected if a potential match is identified.`,
  },
  {
    title: '7. Privacy & Data Protection',
    icon: '🔒',
    content: `Your privacy is important to us. Draviṇa collects and processes personal data in accordance with our Privacy Policy and applicable data protection laws.

We use 256-bit AES encryption to protect your data in transit and at rest. Your personal information is used solely for the purpose of providing our services, verifying your identity, complying with legal obligations, and improving our App.

We do not sell your personal data to third parties. We may share data with trusted partners (such as Stripe for payment processing) and with law enforcement or regulatory authorities when required by law.`,
  },
  {
    title: '8. Intellectual Property',
    icon: '📘',
    content: `The Draviṇa name, logo, and all related marks, designs, and content within the App are the intellectual property of Draviṇa and are protected by applicable copyright, trademark, and intellectual property laws.

You are granted a limited, non-exclusive, non-transferable, revocable license to use the App for personal, non-commercial purposes in accordance with these Terms.

You may not copy, modify, distribute, sell, or lease any part of the App, nor may you reverse-engineer or attempt to extract the source code.`,
  },
  {
    title: '9. Limitation of Liability',
    icon: '🚫',
    content: `To the maximum extent permitted by law, Draviṇa shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, or goodwill, arising from your use of the App.

Our total liability for any claim related to the App or our services shall not exceed the amount of fees paid by you to Draviṇa in the twelve (12) months preceding the claim, or $500, whichever is greater.

Draviṇa is not liable for delays or failures caused by third-party payment processors, banks, network outages, or circumstances beyond our reasonable control.`,
  },
  {
    title: '10. Dispute Resolution',
    icon: '⚖️',
    content: `Any disputes arising out of or relating to these Terms or the use of the App shall first be resolved through good-faith negotiation between the parties.

If a dispute cannot be resolved through negotiation within 30 days, either party may submit the dispute to binding arbitration in accordance with the rules of the American Arbitration Association (AAA). The arbitration shall be conducted in the State of North Carolina.

You agree to waive any right to participate in a class action lawsuit or class-wide arbitration against Draviṇa. Each party shall bear its own costs and attorney's fees unless otherwise determined by the arbitrator.`,
  },
  {
    title: '11. Governing Law',
    icon: '🏛️',
    content: `These Terms shall be governed by and construed in accordance with the laws of the State of North Carolina, United States, without regard to its conflict of law provisions.

You agree to submit to the personal and exclusive jurisdiction of the courts located within North Carolina for the resolution of any disputes not subject to arbitration.`,
  },
  {
    title: '12. Contact Information',
    icon: '✉️',
    content: `If you have any questions about these Terms and Conditions, please contact us:

Email: support@dravina.com
WhatsApp: Available through the Support section in the App
Website: https://dravina.com

Draviṇa
North Carolina, United States`,
  },
];

const LAST_UPDATED = 'April 14, 2026';

// ─── ACCORDION SECTION ────────────────────────────────────────
const Section = ({ section, isOpen, onToggle }) => (
  <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
    <div onClick={onToggle} className="flex items-center gap-3 p-4 cursor-pointer">
      <span className="text-xl flex-shrink-0">{section.icon}</span>
      <p className="font-semibold text-sm m-0 flex-1" style={{ color: '#1a1a2e' }}>{section.title}</p>
      <span className="text-sm flex-shrink-0" style={{ color: '#bbb' }}>{isOpen ? '▲' : '▼'}</span>
    </div>
    {isOpen && (
      <p className="text-sm px-4 pb-4 m-0 whitespace-pre-line leading-relaxed" style={{ color: '#666' }}>
        {section.content}
      </p>
    )}
  </div>
);

function TermsAndConditions() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="min-h-screen" style={{ background: '#f7f8fc', fontFamily: "'Sora', sans-serif" }}>
      {/* ── HEADER ── */}
      <div style={{ background: 'linear-gradient(135deg, #0f4c81 0%, #1a7a6e 100%)' }}>
        <div className="max-w-3xl mx-auto px-5 md:px-8 py-5 flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')}
            className="rounded-xl px-3 py-2 text-white text-lg border-none cursor-pointer hover:bg-white/25 transition-all"
            style={{ background: 'rgba(255,255,255,0.15)' }}>←</button>
          <div>
            <h1 className="text-white font-extrabold text-xl m-0">Terms & Conditions</h1>
            <p className="text-sm m-0" style={{ color: 'rgba(255,255,255,0.7)' }}>Last updated: {LAST_UPDATED}</p>
          </div>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="max-w-3xl mx-auto px-5 md:px-8 py-6 md:py-8">
        <p className="text-sm text-center mb-6" style={{ color: '#888' }}>
          Please read these Terms and Conditions carefully before using the Draviṇa application.
          By using our services, you agree to be bound by these terms.
        </p>
        <div className="flex flex-col gap-3">
          {sections.map((section, i) => (
            <Section key={i} section={section} isOpen={expanded === i}
              onToggle={() => setExpanded(expanded === i ? null : i)} />
          ))}
        </div>
        <p className="text-center text-xs mt-8" style={{ color: '#bbb' }}>© 2026 Draviṇa. All rights reserved.</p>
      </div>
    </div>
  );
}

export default TermsAndConditions;
