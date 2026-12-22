import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { createThomasDefaultState } from '../../data/presets';
import { LiveConnectorPanel } from '../../components/mcp/LiveConnectorPanel';

const client = vi.hoisted(() => ({ list: vi.fn(), call: vi.fn(), issues: vi.fn() }));
vi.mock('../../services/connectors/mcpClient', () => ({ listTools: client.list, callTool: client.call }));
vi.mock('../../services/connectors/githubIssues', () => ({ fetchIssues: client.issues }));

const [base] = createThomasDefaultState().mcpConnectors;
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('live connector panels', () => {
  afterEach(cleanup);

  it('says when a connector is manual', () => {
    render(<LiveConnectorPanel selected={{ ...base, id: 'x', endpointUrl: 'mcp://x' }} onPatch={vi.fn()} />);
    expect(screen.getByText('Manual')).toBeInTheDocument();
  });

  it('fetches GitHub issues into records and reports the import', async () => {
    client.issues.mockResolvedValueOnce([{ number: 4, title: 'Bug', state: 'open', dueOn: '2027-01-01' }, { number: 5, title: 'Old', state: 'closed', dueOn: null }]).mockResolvedValueOnce([]).mockRejectedValueOnce(new Error('GitHub returned HTTP 404'));
    const patch = vi.fn();
    const { rerender } = render(<LiveConnectorPanel selected={{ ...base, id: 'github' }} onPatch={patch} onImportIssues={() => '1 milestones added.'} />);
    type('GitHub repository', 'me/repo');
    const button = screen.getByRole('button', { name: /Fetch issues/ });
    fireEvent.click(button);
    expect(await screen.findByText('2 issues fetched. 1 milestones added.')).toBeInTheDocument();
    expect(patch.mock.calls[0][0].records[0]).toMatchObject({ title: '#4 Bug', payload: 'Due 2027-01-01' });
    rerender(<LiveConnectorPanel selected={{ ...base, id: 'github' }} onPatch={patch} />);
    fireEvent.click(button);
    expect(await screen.findByText('0 issues fetched.')).toBeInTheDocument();
    fireEvent.click(button);
    expect(await screen.findByText(/HTTP 404/)).toBeInTheDocument();
  });

  it('lists and runs tools on an MCP server', async () => {
    client.list.mockResolvedValueOnce([]).mockResolvedValueOnce([{ name: 'a', description: '' }, { name: 'b', description: 'B' }]).mockRejectedValueOnce(new TypeError('No route'));
    client.call.mockResolvedValueOnce('result text');
    render(<LiveConnectorPanel selected={{ ...base, id: 'x', endpointUrl: 'https://a.dev/mcp' }} onPatch={vi.fn()} />);
    const list = screen.getByRole('button', { name: 'List tools' });
    fireEvent.click(list);
    expect(await screen.findByText('0 tools found.')).toBeInTheDocument();
    fireEvent.click(list);
    expect(await screen.findByText('2 tools found.')).toBeInTheDocument();
    type('MCP tool', 'b');
    type('Tool arguments as JSON', '{"x":1}');
    fireEvent.click(screen.getByRole('button', { name: 'Run tool' }));
    expect(await screen.findByText('result text')).toBeInTheDocument();
    expect(client.call).toHaveBeenCalledWith('https://a.dev/mcp', '', 'b', '{"x":1}');
    fireEvent.click(list);
    expect(await screen.findByText(/No route. The server must be running and allow/)).toBeInTheDocument();
  });
});
