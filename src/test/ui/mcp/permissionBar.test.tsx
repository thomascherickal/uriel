import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { base, tool } from './fixtures';
import { McpAiPermissionBar } from '../../../components/mcp/McpAiPermissionBar';

describe('McpAiPermissionBar', () => {
  it('lists connected providers and reports sync/toggle intents', async () => {
    const user = userEvent.setup();
    const providers = base.aiProviders.map((p) => (p.id === 'claude' || p.id === 'gemini' ? { ...p, permissionGranted: true, isDefault: true } : p));
    const connectors = [tool({ aiVendor: 'claude', connected: true, permissionGranted: true }), tool({ id: 't2', aiVendor: 'gemini' })];
    const sync = vi.fn(); const toggle = vi.fn();
    render(<McpAiPermissionBar providers={providers} connectors={connectors} onSyncAll={sync} onToggleAiService={toggle} />);
    await user.click(screen.getByRole('button', { name: /Sync Connected AI Products/i }));
    await user.click(screen.getByRole('button', { name: /Enabled/ }));
    await user.click(screen.getByRole('button', { name: /Paused/ }));
    expect(sync).toHaveBeenCalled();
    expect(toggle.mock.calls).toEqual([['claude', false], ['gemini', true]]);
  });

  it('treats a provider without products as fully enabled', () => {
    const providers = base.aiProviders.map((p) => (p.id === 'cohere' ? { ...p, permissionGranted: true, isDefault: true } : p));
    render(<McpAiPermissionBar providers={providers} connectors={[tool()]} onSyncAll={vi.fn()} onToggleAiService={vi.fn()} />);
    expect(screen.getByText(/0\/0 Products Enabled/)).toBeInTheDocument();
  });
});
