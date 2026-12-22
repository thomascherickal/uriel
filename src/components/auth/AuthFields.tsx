import React from 'react';

export const Field: React.FC<{ label: string; value: string; onChange: (v: string) => void; type?: string; pin?: boolean; autoComplete?: string }> = ({ label, value, onChange, type, pin, autoComplete }) => (
  <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem' }}>
    {label}
    <input
      className="input" required value={value} autoComplete={autoComplete ?? 'off'}
      type={pin ? 'password' : type ?? 'text'} inputMode={pin ? 'numeric' : undefined} maxLength={pin ? 4 : undefined}
      onChange={(e) => onChange(pin ? e.target.value.replace(/\D/g, '') : e.target.value)}
    />
  </label>
);
