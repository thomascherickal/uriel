import React, { createContext, useContext } from 'react';
import type { UiMode } from '../../types';

export const UiModeContext = createContext<UiMode>('advanced');
export const useUiMode = (): UiMode => useContext(UiModeContext);

/** Expert-only controls: shown as normal in Advanced mode, folded behind one click in Basic mode. */
export const AdvancedOnly: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  if (useUiMode() === 'advanced') return <>{children}</>;
  return (
    <details className="advanced-fold card">
      <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Show advanced options: {title}</summary>
      <div style={{ marginTop: 10 }}>{children}</div>
    </details>
  );
};
