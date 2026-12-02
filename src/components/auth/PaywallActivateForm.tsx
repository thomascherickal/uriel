import React, { useState } from 'react';
import { CreditCard, KeyRound, Sparkles } from 'lucide-react';
import type { AuthRecord, PayPalConfig } from '../../types';
import { generatePayPalLicenseKey, hashPassword, saveAuthAccount, validateLicenseKey } from '../../lib/crypto';

interface PaywallActivateFormProps {
  paypalConfig: PayPalConfig;
  onAuthenticated: (account: AuthRecord, rawPassword: string, isNewUser: boolean) => void;
}

export const PaywallActivateForm: React.FC<PaywallActivateFormProps> = ({ paypalConfig, onAuthenticated }) => {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [plan, setPlan] = useState<'monthly' | 'annual' | 'lifetime'>('annual');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const lifetimePrice = paypalConfig.lifetimePriceUsd ?? 250;
  const activePrice = plan === 'lifetime' ? lifetimePrice : plan === 'annual' ? paypalConfig.annualPriceUsd : paypalConfig.monthlyPriceUsd;
  const checkoutUrl = `${paypalConfig.paymentLink}/${activePrice}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !displayName.trim()) { setError('Enter your name and email address.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    const license = validateLicenseKey(licenseKey);
    if (!license.valid) { setError('Invalid license key. Complete PayPal checkout or use Demo Key.'); return; }
    setBusy(true);
    try {
      const hashed = await hashPassword(password);
      const record: AuthRecord = {
        email: email.trim().toLowerCase(), displayName: displayName.trim(), tier: license.tier,
        licenseKey: licenseKey.trim().toUpperCase(), salt: hashed.salt, hash: hashed.hash,
        iterations: hashed.iterations, createdAt: new Date().toISOString(),
      };
      saveAuthAccount(record);
      onAuthenticated(record, password, true);
    } finally { setBusy(false); }
  };

  const handleStartTrial = async () => {
    setError(null);
    if (!email.trim() || !displayName.trim()) { setError('Enter your name and email address.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setBusy(true);
    try {
      const hashed = await hashPassword(password);
      const nowIso = new Date().toISOString();
      const record: AuthRecord = {
        email: email.trim().toLowerCase(), displayName: displayName.trim(), tier: 'trial',
        licenseKey: 'DS-TRIAL-30D', salt: hashed.salt, hash: hashed.hash,
        iterations: hashed.iterations, createdAt: nowIso, trialStartedAt: nowIso,
      };
      saveAuthAccount(record);
      onAuthenticated(record, password, true);
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
      <h2 style={{ fontSize: '1.15rem' }}>Worldwide Pro Access via PayPal</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
        <button type="button" className={`btn ${plan === 'monthly' ? 'btn-primary' : ''}`} onClick={() => setPlan('monthly')}>Monthly — ${paypalConfig.monthlyPriceUsd}</button>
        <button type="button" className={`btn ${plan === 'annual' ? 'btn-primary' : ''}`} onClick={() => setPlan('annual')}>Annual — ${paypalConfig.annualPriceUsd}</button>
        <button type="button" className={`btn ${plan === 'lifetime' ? 'btn-primary' : ''}`} onClick={() => setPlan('lifetime')}>Permanent — ${lifetimePrice}</button>
      </div>
      <a href={checkoutUrl} target="_blank" rel="noreferrer" className="btn btn-cobalt" style={{ textDecoration: 'none' }}>
        <CreditCard size={15} /> Pay with PayPal
      </a>
      <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your Full Name" required />
      <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Email" required />
      <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create Vault Password (min 8 chars)" required />
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="input font-mono" value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="DS-PRO-XXXX-XXXX" required />
        <button type="button" className="btn btn-sm" onClick={() => setLicenseKey(generatePayPalLicenseKey('pro'))}><Sparkles size={13} /> Demo Key</button>
      </div>
      {error && <div role="alert" style={{ padding: 9, borderRadius: 9, background: 'var(--accent-crimson-soft)', color: 'var(--accent-crimson)', fontSize: '0.8rem' }}>{error}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button type="button" className="btn" disabled={busy} onClick={handleStartTrial}>Start 30-Day Demo</button>
        <button type="submit" className="btn btn-primary" disabled={busy}><KeyRound size={15} /> {busy ? 'Provisioning...' : 'Activate & Launch Setup'}</button>
      </div>
    </form>
  );
};
