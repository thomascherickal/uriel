import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { tool } from './fixtures';
import { McpCategoryTable } from '../../../components/mcp/McpCategoryTable';

describe('McpCategoryTable', () => {
  it('expands rows, shows records or empty state, and forwards actions', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn(); const onToggle = vi.fn();
    const items = [
      tool({ aiVendor: 'claude', grantedAiServices: ['claude'], connected: true, crudPermissions: { create: false, read: true, update: false, delete: true } }),
      tool({ id: 't2', name: 'Tool Two', records: [] }),
    ];
    render(<McpCategoryTable items={items} selectedId="t1" onSelect={onSelect} onToggleConnect={onToggle} />);
    await user.click(screen.getByRole('button', { name: 'Expand Tool One' }));
    expect(screen.getByText('Rec one')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Expand Tool Two' }));
    expect(screen.getByText(/No cached records yet/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Expand Tool Two' }));
    await user.click(screen.getByRole('button', { name: /Active/ }));
    await user.click(screen.getAllByRole('button', { name: /Inspect/ })[1]);
    expect(onToggle).toHaveBeenCalledWith(items[0]);
    expect(onSelect).toHaveBeenCalledWith('t2');
  });
});
