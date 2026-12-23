import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { ProjectExplorer } from '../../components/explorer/ProjectExplorer';

const props = () => ({ state: createThomasDefaultState(), selectedTarget: { kind: 'overview' } as const, canInstallPwa: false, onSelectTarget: vi.fn(), onInstallPwa: vi.fn(), onToggleTheme: vi.fn(), onLockVault: vi.fn() });
const groups = (c: HTMLElement) => [...c.querySelectorAll('.explorer-group-label')].map((n) => n.textContent?.trim());

describe('one rail icon per category', () => {
  it('opens only that category, then the whole menu on request', () => {
    const { container } = render(<ProjectExplorer {...props()} />);
    fireEvent.click(screen.getByLabelText('AI Engines'));
    expect(groups(container)).toEqual(['AI Engines']);
    expect(container.querySelector('.nav-group-items')).toBeTruthy();
    fireEvent.click(screen.getByText('Show the whole menu'));
    expect(groups(container).length).toBeGreaterThan(5);
    expect(screen.queryByText('Show the whole menu')).toBeNull();
  });

  it('keeps one logo icon that opens every category', () => {
    const { container } = render(<ProjectExplorer {...props()} />);
    fireEvent.click(screen.getByLabelText('Open the menu'));
    expect(groups(container).length).toBeGreaterThan(5);
    expect(screen.queryByText('Show the whole menu')).toBeNull();
  });

  it('forgets the single category after rolling up', () => {
    const { container } = render(<ProjectExplorer {...props()} />);
    fireEvent.click(screen.getByLabelText('MCP Connectors'));
    fireEvent.click(screen.getByLabelText('Roll up the menu'));
    fireEvent.click(screen.getByLabelText('Open the menu'));
    expect(groups(container).length).toBeGreaterThan(5);
  });
});
