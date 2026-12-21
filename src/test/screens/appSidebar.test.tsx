import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppSidebar } from '../../components/shell/AppSidebar';
import { exerciseAll } from '../ui/exerciser';

describe('AppSidebar', () => {
  it('navigates from every nav item, opens settings and installs the PWA when offered', () => {
    const onSelectScreen = vi.fn(); const onInstallPwa = vi.fn();
    const { container, rerender } = render(<AppSidebar profileName="T" screen="command" theme="dark" unhandledMailCount={2} mcpCount={108} canInstallPwa onSelectScreen={onSelectScreen} onInstallPwa={onInstallPwa} onToggleTheme={vi.fn()} onLockVault={vi.fn()} />);
    exerciseAll(container, 2);
    expect(onSelectScreen).toHaveBeenCalledWith('settings');
    expect(onSelectScreen.mock.calls.length).toBeGreaterThan(3);
    expect(onInstallPwa).toHaveBeenCalled();
    rerender(<AppSidebar profileName="T" screen="command" theme="light" unhandledMailCount={0} mcpCount={108} canInstallPwa={false} onSelectScreen={onSelectScreen} onInstallPwa={onInstallPwa} onToggleTheme={vi.fn()} onLockVault={vi.fn()} />);
    expect(screen.queryByText(/Install/)).toBeNull();
    fireEvent.click(screen.getByText(/Create Standalone App/));
  });
});
