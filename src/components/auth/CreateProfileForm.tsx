import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import type { AuthRecord } from '../../types';
import { hashPassword, loadAuthAccounts, saveAuthAccount } from '../../lib/crypto';

interface CreateProfileFormProps {
  onAuthenticated: (account: AuthRecord, rawPassword: string, isNewUser: boolean) => void;
}

export const MIN_PASSWORD_LENGTH = 8;

/** Validates a new local profile; returns an error message, or null when it is valid. */
export function validateNewProfile(name: string, email: string, password: string, confirm: string): string | null {
  if (!name.trim() || !email.trim()) return 'Enter your name and email address.';
  if (password.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (password !== confirm) return 'The two passwords do not match.';
  const taken = loadAuthAccounts().some((a) => a.email.toLowerCase() === email.trim().toLowerCase());
  return taken ? 'A local profile with that email already exists. Sign in instead.' : null;
}

export const CreateProfileForm: React.FC<CreateProfileFormProps> = ({ onAuthenticated }) => {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validateNewProfile(displayName, email, password, confirm);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      const hashed = await hashPassword(password);
      const record: AuthRecord = {
        email: email.trim().toLowerCase(), displayName: displayName.trim(),
        salt: hashed.salt, hash: hashed.hash, iterations: hashed.iterations, createdAt: new Date().toISOString(),
      };
      saveAuthAccount(record);
      onAuthenticated(record, password, true);
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
      <h2 style={{ fontSize: '1.15rem' }}>Create Your Local Profile</h2>
      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
        Stored only on this device. Your password encrypts your vault, so it cannot be recovered if you lose it.
      </p>
      <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your Full Name" required />
      <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Email" required />
      <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create Vault Password (min 8 chars)" required autoComplete="new-password" />
      <input type="password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm Vault Password" required autoComplete="new-password" />
      {error && <div role="alert" style={{ padding: 9, borderRadius: 9, background: 'var(--accent-crimson-soft)', color: 'var(--accent-crimson)', fontSize: '0.8rem' }}>{error}</div>}
      <button type="submit" className="btn btn-primary" disabled={busy}><UserPlus size={15} /> {busy ? 'Deriving Key...' : 'Create Profile & Launch Setup'}</button>
    </form>
  );
};
