import React from 'react';
import { Palette } from 'lucide-react';
import type { ThemeMode } from '../../types';
import { nextTheme, themeLabel } from '../../data/themes';

interface ThemeCycleButtonProps { theme: ThemeMode; onCycle: () => void }

/** Sidebar button that steps through all six themes, one tap each, and says which comes next. */
export const ThemeCycleButton: React.FC<ThemeCycleButtonProps> = ({ theme, onCycle }) => (
  <button type="button" className="btn btn-sm" onClick={onCycle} aria-label={`Theme ${themeLabel(theme)}. Switch to ${themeLabel(nextTheme(theme))}`}>
    <Palette size={14} /> {themeLabel(theme)} → {themeLabel(nextTheme(theme))}
  </button>
);
