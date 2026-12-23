import type { ThemeMode } from '../types/core';

export interface ThemeOption { id: ThemeMode; label: string; scheme: 'light' | 'dark'; blurb: string }

/** The six colour themes, in picker order. `scheme` says whether a theme is light or dark underneath. */
export const THEMES: readonly ThemeOption[] = [
  { id: 'light', label: 'Light', scheme: 'light', blurb: 'Soft grey, easy in daylight' },
  { id: 'dark', label: 'Dark', scheme: 'dark', blurb: 'Midnight navy with brass' },
  { id: 'playful', label: 'Playful', scheme: 'light', blurb: 'Candy pink, sunny and rounded' },
  { id: 'professional', label: 'Professional', scheme: 'light', blurb: 'Crisp white and corporate blue' },
  { id: 'artistic', label: 'Artistic', scheme: 'dark', blurb: 'Plum studio with warm paper tones' },
  { id: 'techno', label: 'Techno', scheme: 'dark', blurb: 'Black glass with neon green' },
];

export function themeScheme(theme: ThemeMode): 'light' | 'dark' {
  return THEMES.find((t) => t.id === theme)?.scheme ?? 'dark';
}

export const isDarkTheme = (theme: ThemeMode): boolean => themeScheme(theme) === 'dark';

/** The quick Light/Dark switch: a dark theme goes to Light, any light theme goes to Dark. */
export const toggledTheme = (theme: ThemeMode): ThemeMode => (isDarkTheme(theme) ? 'light' : 'dark');

/** Reads a theme name such as "playful" from free text. */
export function findTheme(text: string): ThemeMode | undefined {
  return THEMES.find((t) => t.id === text.trim().toLowerCase())?.id;
}

/** The next theme in picker order, wrapping round, for the one-tap sidebar button. */
export function nextTheme(theme: ThemeMode): ThemeMode {
  const i = THEMES.findIndex((t) => t.id === theme);
  return THEMES[(i + 1) % THEMES.length].id;
}

export const themeLabel = (theme: ThemeMode): string => THEMES.find((t) => t.id === theme)?.label ?? 'Dark';
