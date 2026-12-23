import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { DetailPaneRouter } from '../../components/explorer/DetailPaneRouter';

afterEach(() => vi.unstubAllGlobals());

describe('Settings & Vault Sync screen', () => {
  it('shows timezone, OpenRouter key and models, interface and tooltip options', () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
    const noop = vi.fn(async () => undefined);
    render(<DetailPaneRouter target={{ kind: 'settings' }} state={createThomasDefaultState()} focusMinutes={25} canInstallPwa={false} onSelectTarget={vi.fn()} onChangeState={vi.fn()} onRunCheckInNow={vi.fn()} onInstallPwa={vi.fn()} onWizardDone={vi.fn()} onPushGist={noop} onPullAndMergeGist={noop} onMergeLocalDiskFile={noop} />);
    expect(screen.getByLabelText('Your timezone')).toBeTruthy();
    expect(screen.getByLabelText(/OpenRouter API key/)).toBeTruthy();
    expect(screen.getByLabelText('Model', { selector: 'select' })).toBeTruthy();
    expect(screen.getByLabelText('Screen detail')).toBeTruthy();
    expect(screen.getByText(/Show helper tooltips/)).toBeTruthy();
  });
});
