import { describe, it, expect, vi, afterEach } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { connectorMode } from '../../services/connectors/connectorMode';
import { fetchIssues, importIssues, type GitHubIssue } from '../../services/connectors/githubIssues';
import { issueImporter } from '../../services/connectors/issueImporter';

const reply = (body: unknown, status = 200) => vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body });
const issues: GitHubIssue[] = [
  { number: 1, title: 'Open', state: 'open', dueOn: '2027-01-05' },
  { number: 2, title: 'Done', state: 'closed', dueOn: null },
  { number: 3, title: 'No date', state: 'open', dueOn: null },
];

describe('connector modes and GitHub issues', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('labels connectors by whether they reach a server', () => {
    const [first] = createThomasDefaultState().mcpConnectors;
    expect(connectorMode({ ...first, id: 'github' })).toBe('github');
    expect(connectorMode({ ...first, id: 'x', endpointUrl: ' https://a.dev/mcp' })).toBe('mcp');
    expect(connectorMode({ ...first, id: 'x', endpointUrl: 'mcp://x' })).toBe('manual');
  });

  it('fetches issues, skips pull requests and reports errors', async () => {
    await expect(fetchIssues('nope', '')).rejects.toThrow('owner/name');
    const fetcher = reply([{ number: 1, title: 'A', state: 'open', milestone: { due_on: '2027-02-01T00:00:00Z' } }, { number: 2, title: 'PR', state: 'open', pull_request: {} }, { number: 3, title: 'B', state: 'closed', milestone: null }]);
    vi.stubGlobal('fetch', fetcher);
    expect(await fetchIssues(' me/repo ', ' tok ')).toEqual([{ number: 1, title: 'A', state: 'open', dueOn: '2027-02-01' }, { number: 3, title: 'B', state: 'closed', dueOn: null }]);
    expect(fetcher.mock.calls[0][1].headers.authorization).toBe('Bearer tok');
    vi.stubGlobal('fetch', reply({}, 404));
    await expect(fetchIssues('me/repo', '')).rejects.toThrow('HTTP 404');
  });

  it('adds open issues once and only ever ticks milestones off', () => {
    const base = createThomasDefaultState();
    const first = importIssues(base, 'me/repo', issues);
    expect(first).toMatchObject({ added: 2, closed: 0 });
    const again = importIssues(first.state, 'me/repo', issues.map((i) => ({ ...i, state: 'closed' as const })));
    expect(again).toMatchObject({ added: 0, closed: 2 });
    expect(importIssues(again.state, 'me/repo', issues)).toMatchObject({ added: 0, closed: 0 });
    const named = { ...base, projects: [{ ...base.projects[0], id: 'z', name: 'Other', milestones: [] }, { ...base.projects[0], id: 'r', name: 'The Repo', milestones: [], deadline: undefined as unknown as string }] };
    expect(importIssues(named, 'me/repo', issues).state.projects[1].milestones).toHaveLength(2);
    expect(importIssues(named, 'me/repo', [issues[1]]).state.projects[1].progressPct).toBe(named.projects[1].progressPct);
    expect(importIssues({ ...base, projects: [] }, 'me/repo', issues).added).toBe(0);
  });

  it('applies the import to the newest state and describes it', () => {
    const base = createThomasDefaultState();
    const change = vi.fn();
    expect(issueImporter(base, change)('me/repo', issues)).toBe('2 milestones added, 0 ticked off.');
    expect(issueImporter(base, change)(undefined as unknown as string, issues)).toBe('');
    expect(issueImporter({ ...base, projects: [] }, change)('me/repo', issues)).toMatch(/^Add an anchor project first/);
    expect(change.mock.calls[0][0](base).projects[0].milestones.length).toBe(base.projects[0].milestones.length + 2);
  });
});
