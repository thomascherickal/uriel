import React from 'react';

export const RecoveryNotice: React.FC<{ code: string; onContinue: () => void }> = ({ code, onContinue }) => (
  <div className="modal-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <h1 style={{ fontSize: '1.3rem' }}>Your secret reset PIN</h1>
    <p style={{ margin: 0 }}>Write it down and keep it somewhere safe. It is the only way to reset a forgotten PIN, and it is shown only now. Without it and your PIN, your data cannot be opened.</p>
    <code style={{ fontSize: '1.6rem', textAlign: 'center', letterSpacing: 4 }}>{code}</code>
    <button type="button" className="btn btn-primary" onClick={onContinue}>I have written it down</button>
  </div>
);
