import React from 'react';
import type { ThemeMode } from '../../types';
import { THEMES } from '../../data/themes';

interface ThemePickerProps { theme: ThemeMode; onSetTheme: (theme: ThemeMode) => void; id?: string }

/** Drop-down with all six colour themes. */
export const ThemePicker: React.FC<ThemePickerProps> = ({ theme, onSetTheme, id }) => (
  <select id={id} className="input" style={{ width: 'auto', padding: '4px 8px' }} aria-label="Colour theme" value={theme} onChange={(e) => onSetTheme(e.target.value as ThemeMode)}>
    {THEMES.map((t) => <option key={t.id} value={t.id} title={t.blurb}>{t.label}</option>)}
  </select>
);
