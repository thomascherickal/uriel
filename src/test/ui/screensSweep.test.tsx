import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { ScreenKey } from '../../types';
import { RouterHost, exerciseAll } from './exerciser';

const SCREENS: ScreenKey[] = ['command', 'focus', 'goals', 'habits', 'sleep', 'inbox', 'mcp', 'ai', 'saturday', 'scheduler', 'wizard', 'settings'];

describe('every screen survives full interaction sweeps', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }));
    vi.stubGlobal('confirm', () => true); vi.stubGlobal('alert', () => undefined);
    vi.spyOn(window, 'open').mockReturnValue(null);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it.each(SCREENS)('%s', (screen) => {
    const { container, unmount } = render(<RouterHost screen={screen} />);
    exerciseAll(container);
    expect(container.isConnected).toBe(true);
    unmount();
  });
});
