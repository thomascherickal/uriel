import React, { useEffect, useState } from 'react';
import type { ThemeMode } from '../types';
import { isDarkTheme, themeLabel, THEMES } from '../data/themes';
import { BrandIcon } from './common/BrandIcon';

export const SPLASH_MS = 2600;
export const SPLASH_THEME_CYCLE_MS = 1400;

interface SplashScreenProps {
  theme: ThemeMode;
  onToggleTheme?: () => void;
  onContinue: () => void;
  /** How long the splash stays before opening Uriel; 0 waits for a tap or key. */
  autoAdvanceMs?: number;
}

/** Opening screen: auto-cycles through all six themes with animated art and gradients. Tap, Enter or wait to continue. */
export const SplashScreen: React.FC<SplashScreenProps> = ({ theme, onContinue, autoAdvanceMs = SPLASH_MS }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const cycleId = window.setInterval(() => setStep((s) => (s + 1) % THEMES.length), SPLASH_THEME_CYCLE_MS);
    return () => window.clearInterval(cycleId);
  }, []);

  const startIdx = Math.max(0, THEMES.findIndex((t) => t.id === theme));
  const activeTheme = THEMES[(startIdx + step) % THEMES.length].id;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') onContinue(); };
    window.addEventListener('keydown', onKey);
    const timer = autoAdvanceMs > 0 ? window.setTimeout(onContinue, autoAdvanceMs) : undefined;
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(timer); };
  }, [autoAdvanceMs, onContinue]);

  const dark = isDarkTheme(activeTheme);
  const art = `${import.meta.env.BASE_URL}splash/splash-${dark ? 'dark' : 'light'}.svg`;
  const altText = dark
    ? 'A gold compass rose rising over dark mountains under a starry sky'
    : 'A crimson and black compass rose over grey hills in a pale dawn sky';

  return (
    <div className="splash-screen" data-theme={activeTheme} role="button" tabIndex={0} aria-label="Open Uriel" onClick={onContinue}>
      <img className="splash-art" src={art} alt={altText} />
      <div className="splash-vignette" aria-hidden="true" />
      <div className="splash-content">
        <div className="splash-emblem">
          <div className="splash-emblem-halo" aria-hidden="true" />
          <div className="splash-emblem-ring" aria-hidden="true" />
          <div className="splash-emblem-inner"><BrandIcon size={54} /></div>
        </div>
        <h1>URIEL</h1>
        <p>My Digital Assistant · free and open source</p>
        <span className="pill" aria-label={`Theme preview: ${themeLabel(activeTheme)}`}>
          <span>{themeLabel(activeTheme)}</span>
          <span className="splash-dots" aria-hidden="true">
            {THEMES.map((t) => <span key={t.id} className={`splash-dot ${t.id === activeTheme ? 'active' : ''}`} />)}
          </span>
        </span>
        {autoAdvanceMs > 0 && <div className="splash-progress" aria-hidden="true"><span style={{ ['--splash-ms' as string]: `${autoAdvanceMs}ms` }} /></div>}
        <p style={{ fontSize: '0.78rem' }}>Tap or press Enter to begin</p>
      </div>
    </div>
  );
};
