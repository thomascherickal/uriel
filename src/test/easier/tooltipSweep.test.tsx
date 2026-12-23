import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { ScreenKey } from '../../types';
import { CONTROL_SELECTOR, tipFor } from '../../services/tooltips/describe';
import { RouterHost } from '../ui/exerciser';

const SCREENS: ScreenKey[] = ['command', 'focus', 'goals', 'habits', 'sleep', 'inbox', 'mcp', 'ai', 'saturday', 'scheduler', 'wizard', 'settings'];

describe('every control on every screen has a 30+ word tooltip', () => {
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) })); });
  afterEach(() => vi.unstubAllGlobals());

  it.each(SCREENS)('%s', (screen) => {
    const { container, unmount } = render(<RouterHost screen={screen} />);
    const controls = [...container.querySelectorAll(CONTROL_SELECTOR)];
    expect(controls.length).toBeGreaterThan(0);
    for (const el of controls) expect(tipFor(el).trim().split(/\s+/).length).toBeGreaterThanOrEqual(30);
    unmount();
  });
});
