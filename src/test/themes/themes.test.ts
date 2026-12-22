import { describe, expect, it } from 'vitest';
import { THEMES, findTheme, isDarkTheme, themeScheme, toggledTheme } from '../../data/themes';
import { parseCommandInput } from '../../services/commandParser';
import { executeCommandAction } from '../../services/commandExecutor';
import { createBlankSupervisorState } from '../../data/presets';
import fs from 'node:fs';

describe('colour themes', () => {
  it('offers the six themes in order', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['light', 'dark', 'playful', 'professional', 'artistic', 'techno']);
  });

  it('knows each theme scheme and toggles between light and dark', () => {
    expect(themeScheme('playful')).toBe('light');
    expect(themeScheme('techno')).toBe('dark');
    expect(themeScheme('nope' as never)).toBe('dark');
    expect(isDarkTheme('artistic')).toBe(true);
    expect(toggledTheme('techno')).toBe('light');
    expect(toggledTheme('professional')).toBe('dark');
  });

  it('finds a theme by name', () => {
    expect(findTheme(' Techno ')).toBe('techno');
    expect(findTheme('neon')).toBeUndefined();
  });

  it('parses and runs theme commands', () => {
    const action = parseCommandInput('set theme Playful');
    expect(action).toMatchObject({ type: 'set-theme', theme: 'playful' });
    expect(parseCommandInput('artistic theme')).toMatchObject({ theme: 'artistic' });
    expect(parseCommandInput('dark').type).toBe('toggle-theme');
    const state = createBlankSupervisorState();
    expect(executeCommandAction(state, action).nextState.theme).toBe('playful');
    expect(executeCommandAction({ ...state, theme: 'techno' }, { type: 'toggle-theme', preview: '' }).nextState.theme).toBe('light');
  });

  it('defines a stylesheet block for every extra theme', () => {
    const css = ['themes', 'themesBold'].map((f) => fs.readFileSync(`src/styles/${f}.css`, 'utf8')).join('');
    for (const id of ['playful', 'professional', 'artistic', 'techno']) expect(css).toContain(`[data-theme='${id}'] {`);
  });
});
