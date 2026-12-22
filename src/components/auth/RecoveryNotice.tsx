import React from 'react';
import { handleMailClick, recoveryMailto } from './openMail';

export const RecoveryNotice: React.FC<{ email: string; code: string; onContinue: () => void }> = ({ email, code, onContinue }) => {
  const url = recoveryMailto(email, code);
  return (
    <div className="modal-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h1 style={{ fontSize: '1.3rem' }}>Keep your recovery code</h1>
      <p style={{ margin: 0 }}>It is the only way to reset a forgotten PIN, and it is shown only now. Without it and your PIN, your data cannot be opened.</p>
      <code style={{ fontSize: '1.2rem', textAlign: 'center' }}>{code}</code>
      <a className="btn" href={url} onClick={(e) => handleMailClick(e, url)}>Email it to myself</a>
      <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>This opens a draft in your email app. Press Send there.</span>
      <button type="button" className="btn btn-primary" onClick={onContinue}>I have saved the code</button>
    </div>
  );
};
