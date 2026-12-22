import React, { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../types';
import { isDarkTheme } from '../data/themes';
import { BrandIcon } from './common/BrandIcon';

export const SPLASH_MS = 2600;

interface SplashScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onContinue: () => void;
  /** How long the splash stays before opening Uriel; 0 waits for a tap or key. */
  autoAdvanceMs?: number;
}

/** Opening screen: night art in the dark theme, dawn art in the light theme. Tap, Enter or wait to continue. */
export const SplashScreen: React.FC<SplashScreenProps> = ({ theme, onToggleTheme, onContinue, autoAdvanceMs = SPLASH_MS }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') onContinue(); };
    window.addEventListener('keydown', onKey);
    const timer = autoAdvanceMs > 0 ? window.setTimeout(onContinue, autoAdvanceMs) : undefined;
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(timer); };
  }, [autoAdvanceMs, onContinue]);

  const art = `${import.meta.env.BASE_URL}splash/splash-${isDarkTheme(theme) ? 'dark' : 'light'}.svg`;
  const altText = isDarkTheme(theme)
    ? 'A gold compass rose rising over dark mountains under a starry sky'
    : 'A crimson and black compass rose over grey hills in a pale dawn sky';

  return (
    <div className="splash-screen" role="button" tabIndex={0} aria-label="Open Uriel" onClick={onContinue}>
      <img className="splash-art" src={art} alt={altText} />
      <button type="button" className="btn btn-sm splash-theme" aria-label="Toggle light and dark theme" onClick={(e) => { e.stopPropagation(); onToggleTheme(); }}>
        {isDarkTheme(theme) ? <Sun size={14} /> : <Moon size={14} />} {isDarkTheme(theme) ? 'Light' : 'Dark'}
      </button>
      <div className="splash-content">
        <BrandIcon size={52} />
        <h1>URIEL</h1>
        <p>My Digital Assistant · free and open source</p>
        {autoAdvanceMs > 0 && <div className="splash-progress" aria-hidden="true"><span style={{ ['--splash-ms' as string]: `${autoAdvanceMs}ms` }} /></div>}
        <p style={{ fontSize: '0.78rem' }}>Tap or press Enter to begin</p>
      </div>
    </div>
  );
};
