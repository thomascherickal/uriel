import React, { useState } from 'react';
import { createAccount, resetPin, signIn } from '../../lib/accounts/accounts';
import { Field } from './AuthFields';

export type AuthMode = 'login' | 'create' | 'forgot';
const TITLES: Record<AuthMode, string> = { login: 'Sign in', create: 'Set up your PIN', forgot: 'Reset your PIN' };
const MAX_TRIES = 5;
export const COOL_DOWN_MS = 30_000;

interface Props { mode: AuthMode; onMode: (m: AuthMode) => void; onDone: (recovery: { email: string; code: string } | null) => void }

export const AuthForm: React.FC<Props> = ({ mode, onMode, onDone }) => {
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [again, setAgain] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(0);

  const run = async (): Promise<string | null> => {
    if (mode !== 'login' && pin !== again) throw new Error('The two PINs do not match.');
    if (mode === 'create') return createAccount(email, pin);
    if (mode === 'forgot') return resetPin(email, code, pin);
    await signIn(email, pin);
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const recovery = await run();
      onDone(recovery ? { email: email.trim(), code: recovery } : null);
    } catch (err) {
      setError((err as Error).message);
      setPin(''); setAgain('');
      const tries = wrong + 1;
      setWrong(tries);
      if (mode === 'login' && tries >= MAX_TRIES) {
        setError('Too many tries. Wait 30 seconds.');
        window.setTimeout(() => { setWrong(0); setBusy(false); setError(null); }, COOL_DOWN_MS);
        return;
      }
    }
    setBusy(false);
  };

  return (
    <form className="modal-panel" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }} aria-label={TITLES[mode]}>
      <h1 style={{ fontSize: '1.3rem' }}>{TITLES[mode]}</h1>
      <Field label="Email" type="email" autoComplete="username" value={email} onChange={setEmail} />
      {mode === 'forgot' && <Field label="Recovery code (from the email you sent yourself)" value={code} onChange={setCode} />}
      <Field label={mode === 'login' ? 'PIN' : 'New 4-digit PIN'} pin value={pin} onChange={setPin} />
      {mode !== 'login' && <Field label="Repeat PIN" pin value={again} onChange={setAgain} />}
      {error && <div role="alert" style={{ color: 'var(--accent-crimson)', fontSize: '0.82rem' }}>{error}</div>}
      <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Please wait...' : TITLES[mode]}</button>
      {mode === 'login' && <button type="button" className="btn btn-sm" onClick={() => onMode('forgot')}>Forgot PIN?</button>}
      <button type="button" className="btn btn-sm" onClick={() => onMode(mode === 'login' ? 'create' : 'login')}>{mode === 'login' ? 'Add another user' : 'Back to sign in'}</button>
      <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>Everything stays on this device. There is no Google or cloud sign-in.</span>
    </form>
  );
};
