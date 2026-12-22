import { beforeEach, describe, expect, it } from 'vitest';
import { act, render } from '@testing-library/react';
import { props, resetHarness } from '../screens/appHarness';
import { App } from '../../App';
import { AUTOSAVE_PAUSED } from '../../hooks/useAutosave';

describe('App autosave wiring', () => {
  beforeEach(() => resetHarness({ showReloadModal: true }));

  it('pauses autosave when the reload is skipped, until Save is pressed', async () => {
    render(<App />);
    act(() => { props.VaultReloadModal.onDeclineStartFresh(); });
    expect(props.ScreenPersistenceBar.statusMessage).toBe(AUTOSAVE_PAUSED);
    await act(async () => { props.ScreenPersistenceBar.onSaveSlice('habits'); });
    expect(props.ScreenPersistenceBar.statusMessage).not.toBe(AUTOSAVE_PAUSED);
    act(() => { props.ScreenPersistenceBar.onUndo(); });
  });
});
