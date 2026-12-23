import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { ProjectExplorer } from '../../components/explorer/ProjectExplorer';

const props = () => ({ state: createThomasDefaultState(), selectedTarget: { kind: 'overview' } as const, canInstallPwa: false, onSelectTarget: vi.fn(), onInstallPwa: vi.fn(), onToggleTheme: vi.fn(), onLockVault: vi.fn() });

describe('permanent rolled-up menu', () => {
  it('starts rolled up with one icon per section, and the brand icon opens the menu', () => {
    const { container } = render(<ProjectExplorer {...props()} />);
    expect(container.querySelector('.sidebar.rail')).toBeTruthy();
    expect(screen.queryByLabelText('Filter Project Explorer')).toBeNull();
    for (const label of ['Command & Focus', 'AI Engines', 'MCP Connectors', 'Inbox & System', 'Daily Rhythm & Sleep']) expect(screen.getByLabelText(label)).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Open the menu'));
    expect(container.querySelector('.sidebar.expanded')).toBeTruthy();
    expect(screen.getByLabelText('Filter Project Explorer')).toBeTruthy();
  });

  it('opens from any section icon, stays open after a choice and rolls up only with its button', () => {
    const p = props();
    const { container } = render(<ProjectExplorer {...p} />);
    fireEvent.click(screen.getByLabelText('AI Engines'));
    expect(container.querySelector('.sidebar.expanded')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Roll up the menu'));
    expect(container.querySelector('.sidebar.rail')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Command & Focus'));
    fireEvent.click(screen.getByText('Focus Cockpit'));
    expect(p.onSelectTarget).toHaveBeenCalledWith({ kind: 'focus' });
    expect(container.querySelector('.sidebar.expanded')).toBeTruthy();
    fireEvent.click(screen.getByText('Daily Command Rail'));
    expect(p.onSelectTarget).toHaveBeenLastCalledWith({ kind: 'rail' });
    expect(screen.getByLabelText('Filter Project Explorer')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Roll up the menu'));
    expect(container.querySelector('.sidebar.rail')).toBeTruthy();
  });
});
