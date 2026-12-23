import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../../../data/presets';
import { OverviewSingleCard } from '../../../components/explorer/OverviewSingleCard';
import { McpPermissionsSingleCard } from '../../../components/explorer/McpPermissionsSingleCard';
import { SingleMcpCategoryCard } from '../../../components/explorer/SingleMcpCategoryCard';
import { clickEach, typeEach } from '../exerciser';
import { ProjectExplorer } from '../../../components/explorer/ProjectExplorer';

const state = createThomasDefaultState();

describe('explorer single cards', () => {
  afterEach(() => vi.restoreAllMocks());

  it('overview routes quick actions, jumps and customize, with or without onAskAi', async () => {
    const user = userEvent.setup();
    const select = vi.fn(); const ask = vi.fn();
    const noSleep = { ...state, sleepTimer: undefined, dailySchedule: { ...state.dailySchedule, reviewTimeOfDay: undefined } };
    const { rerender } = render(<OverviewSingleCard state={noSleep} onSelectTarget={select} onAskAi={ask} />);
    await user.click(screen.getByRole('button', { name: /Customize Role/i }));
    expect(select).toHaveBeenCalledWith({ kind: 'customization' });
    await clickEach(user, document.querySelectorAll('.detail-jump-row'));
    expect(ask).toHaveBeenCalled();
    rerender(<OverviewSingleCard state={state} onSelectTarget={select} />);
    await user.click(document.querySelector('.detail-jump-row') as Element);
    expect(select).toHaveBeenCalled();
  });

  it('overview shows the active sleep window only at night', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 0, 5, 23, 30));
    const { unmount } = render(<OverviewSingleCard state={state} onSelectTarget={vi.fn()} />);
    expect(screen.getByText(/· Active/)).toBeInTheDocument();
    unmount(); vi.setSystemTime(new Date(2026, 0, 5, 12, 0));
    render(<OverviewSingleCard state={state} onSelectTarget={vi.fn()} />);
    expect(screen.queryByText(/· Active/)).toBeNull();
    vi.useRealTimers();
  });

  it('permissions card syncs, toggles per AI service and exports the bridge JSON', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const providers = state.aiProviders.map((p) => (p.id === 'claude' ? { ...p, permissionGranted: true, isDefault: true } : p));
    render(<McpPermissionsSingleCard providers={providers} connectors={state.mcpConnectors} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Export MCP Bridge JSON/i }));
    expect(click).toHaveBeenCalled();
    await clickEach(user, screen.getAllByRole('button'));
    expect(onChange).toHaveBeenCalled();
  });

  it('category card filters, selects, toggles connection and patches the inspector', async () => {
    const user = userEvent.setup();
    const category = state.mcpConnectors[0].category;
    const onChange = vi.fn();
    const { container } = render(<SingleMcpCategoryCard category={category} connectors={state.mcpConnectors} onChange={onChange} />);
    await clickEach(user, container.querySelectorAll('button'));
    await typeEach(user, container.querySelectorAll('input:not([type=checkbox]),textarea'), 'z');
    expect(onChange).toHaveBeenCalled();
    await user.type(screen.getByPlaceholderText(/Filter/i), 'zzzzqq-none');
    expect(screen.getByText(/0 \/ 0 Active/)).toBeInTheDocument();
  });

  it('project explorer filters, collapses, selects and fires footer actions', async () => {
    const user = userEvent.setup();
    const props = { onSelectTarget: vi.fn(), onInstallPwa: vi.fn(), onToggleTheme: vi.fn(), onLockVault: vi.fn() };
    const { container, rerender } = render(<ProjectExplorer startOpen state={state} selectedTarget={{ kind: 'overview' }} canInstallPwa {...props} />);
    await clickEach(user, container.querySelectorAll('button:not(.explorer-leaf):not([aria-label="Roll up the menu"])'));
    expect(props.onLockVault).toHaveBeenCalled();
    await user.type(screen.getByLabelText(/Filter Project Explorer/i), 'zzz-nomatch');
    rerender(<ProjectExplorer startOpen state={{ ...state, theme: 'light' }} selectedTarget={{ kind: 'overview' }} canInstallPwa={false} {...props} />);
    expect(screen.queryByText(/Install PWA/)).toBeNull();
    expect(screen.getByText(/Light → Dark/)).toBeInTheDocument();
    await user.clear(screen.getByLabelText(/Filter Project Explorer/i));
    await user.click(container.querySelector('.explorer-leaf') as Element);
    expect(props.onSelectTarget).toHaveBeenCalled();
  });
});
