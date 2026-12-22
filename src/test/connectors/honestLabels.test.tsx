import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { McpServerPanel } from '../../components/mcp/McpServerPanel';
import { createBlankSupervisorState } from '../../data/presets';

const server = vi.hoisted(() => ({ list: vi.fn(), call: vi.fn() }));
vi.mock('../../services/connectors/mcpClient', () => ({ listTools: server.list, callTool: server.call }));

describe('honest connector labels', () => {
  it('gives a new vault no made-up records or sync times', () => {
    for (const connector of createBlankSupervisorState().mcpConnectors) {
      expect(connector).toMatchObject({ records: [], lastSyncedAt: null });
    }
  });

  it('only mentions CORS when the server could not be reached', async () => {
    const user = userEvent.setup();
    const selected = { ...createBlankSupervisorState().mcpConnectors[0], endpointUrl: 'http://localhost:3001/mcp' };
    render(<McpServerPanel selected={selected} />);
    server.list.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await user.click(screen.getByRole('button', { name: 'List tools' }));
    expect(screen.getByRole('status').textContent).toMatch(/CORS/);
    server.list.mockRejectedValueOnce(new SyntaxError('Unexpected token'));
    await user.click(screen.getByRole('button', { name: 'List tools' }));
    expect(screen.getByRole('status').textContent).toBe('Unexpected token');
  });
});
