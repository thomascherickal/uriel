import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { rec, tool } from './fixtures';
import { clickEach } from '../exerciser';
import { McpDetailPane } from '../../../components/mcp/McpDetailPane';

describe('McpDetailPane', () => {
  it('patches connection, permissions, endpoint and key', async () => {
    const user = userEvent.setup();
    const onPatch = vi.fn();
    const { rerender } = render(<McpDetailPane selected={tool()} onPatch={onPatch} />);
    await user.click(screen.getByRole('button', { name: 'Connect' }));
    expect(onPatch).toHaveBeenLastCalledWith(expect.objectContaining({ connected: true, permissionGranted: true }));
    await clickEach(user, screen.getAllByRole('checkbox'));
    await user.type(screen.getByPlaceholderText('Endpoint URL'), 'x');
    await user.type(screen.getByLabelText('MCP API Key'), 'k');
    rerender(<McpDetailPane selected={tool({ connected: true, permissionGranted: true })} onPatch={onPatch} />);
    await user.click(screen.getByRole('button', { name: 'Connected' }));
    expect(onPatch).toHaveBeenLastCalledWith(expect.objectContaining({ connected: false, permissionGranted: true }));
  });

  it('creates, edits and deletes records and respects CRUD limits', async () => {
    const user = userEvent.setup();
    const onPatch = vi.fn();
    const sel = tool({ records: [rec, { ...rec, id: 'r2', title: 'Rec two' }] });
    const { container, rerender } = render(<McpDetailPane selected={sel} onPatch={onPatch} />);
    await user.click(screen.getByRole('button', { name: /Create/ }));
    fireEvent.submit(container.querySelector('form') as Element);
    expect(onPatch).not.toHaveBeenCalled();
    await user.type(screen.getByPlaceholderText(/New Tool One record/), ' New ');
    await user.click(screen.getByRole('button', { name: /Create/ }));
    await user.type(screen.getByPlaceholderText(/New Tool One record/), 'B');
    await user.clear(screen.getByPlaceholderText('Status')); await user.type(screen.getByPlaceholderText('Status'), 'Done');
    await user.click(screen.getByRole('button', { name: /Create/ }));
    await user.type(screen.getByPlaceholderText(/New Tool One record/), 'C');
    await user.clear(screen.getByPlaceholderText('Status'));
    await user.click(screen.getByRole('button', { name: /Create/ }));
    expect(onPatch.mock.calls.map((c) => c[0].records[0].status)).toEqual(['Active', 'Done', 'Active']);
    const [edit, del] = container.querySelectorAll('.btn-sm:not(.btn-primary)[type=button]:has(svg)');
    await user.click(edit as Element);
    await user.clear(screen.getByPlaceholderText('Status')); await user.type(screen.getByPlaceholderText('Status'), '  ');
    await user.click(screen.getByRole('button', { name: /Update/ }));
    expect(onPatch.mock.calls[3][0].records[0]).toMatchObject({ id: 'r1', status: 'Active' });
    expect(onPatch.mock.calls[3][0].records[1].id).toBe('r2');
    await user.click(edit as Element);
    await user.click(screen.getByRole('button', { name: /Update/ }));
    expect(onPatch.mock.calls[4][0].records[0].status).toBe('Open');
    await user.click(del as Element);
    expect(onPatch.mock.calls[5][0].records.map((r: { id: string }) => r.id)).toEqual(['r2']);
    rerender(<McpDetailPane selected={tool({ crudPermissions: { create: false, read: true, update: false, delete: false } })} onPatch={onPatch} />);
    expect(screen.getByRole('button', { name: /Create/ })).toBeDisabled();
  });

  it('edit mode disables Update when update permission is off', async () => {
    const user = userEvent.setup();
    const sel = tool({ crudPermissions: { create: true, read: true, update: true, delete: true } });
    const { container, rerender } = render(<McpDetailPane selected={sel} onPatch={vi.fn()} />);
    await user.click(container.querySelector('.btn-sm:not(.btn-primary)[type=button]:has(svg)') as Element);
    rerender(<McpDetailPane selected={{ ...sel, crudPermissions: { ...sel.crudPermissions, update: false } }} onPatch={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Update/ })).toBeDisabled();
  });
});
