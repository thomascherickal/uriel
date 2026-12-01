import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../data/presets';
import { McpHub } from '../components/McpHub';

describe('McpHub 108+ connectors with nested trees and nested tables', () => {
  it('registers 108 unique MCP connectors and expands nested sub-table rows', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const ids = new Set(state.mcpConnectors.map((c) => c.id));
    expect(state.mcpConnectors.length).toBeGreaterThanOrEqual(108);
    expect(ids.size).toBe(state.mcpConnectors.length);

    const onChange = vi.fn();
    render(<McpHub connectors={state.mcpConnectors} aiProviders={state.aiProviders} onChange={onChange} />);
    expect(screen.getByText(/108 Tools Registered/i)).toBeInTheDocument();

    const expandBtn = screen.getByRole('button', { name: /Expand Claude Code/i });
    await user.click(expandBtn);
    expect(screen.getAllByText(/Claude Code MCP Session/i).length).toBeGreaterThanOrEqual(2);

    await user.click(screen.getByRole('button', { name: /Sync Connected AI Products/i }));
    expect(onChange).toHaveBeenCalled();
  });
});
