import type { MilestoneItem, SupervisorState } from '../../types';
import { getLocalDateKey } from '../scheduler/scheduleMath';

export interface GitHubIssue {
  number: number;
  title: string;
  state: 'open' | 'closed';
  dueOn: string | null;
}

interface RawIssue { number: number; title: string; state: 'open' | 'closed'; pull_request?: unknown; milestone?: { due_on: string | null } | null }

/** The repository's 100 most recently updated issues, without pull requests. A token is needed for private ones. */
export async function fetchIssues(repo: string, token: string): Promise<GitHubIssue[]> {
  const name = repo.trim();
  if (!/^[\w.-]+\/[\w.-]+$/.test(name)) throw new Error('Enter the repository as owner/name.');
  const headers: Record<string, string> = { accept: 'application/vnd.github+json' };
  if (token.trim()) headers.authorization = `Bearer ${token.trim()}`;
  const res = await fetch(`https://api.github.com/repos/${name}/issues?state=all&sort=updated&per_page=100`, { headers });
  if (!res.ok) throw new Error(`GitHub returned HTTP ${res.status}`);
  const raw = (await res.json()) as RawIssue[];
  return raw.filter((i) => !i.pull_request).map((i) => ({ number: i.number, title: i.title, state: i.state, dueOn: i.milestone?.due_on?.slice(0, 10) ?? null }));
}

/**
 * Adds open issues as milestones of the project named like the repository (else the first one).
 * Running it again ticks off closed issues and never unticks anything.
 */
export function importIssues(state: SupervisorState, repo: string, issues: GitHubIssue[]): { state: SupervisorState; added: number; closed: number } {
  const short = repo.split('/')[1].toLowerCase();
  const project = state.projects.find((p) => p.name.toLowerCase().includes(short)) ?? state.projects[0];
  if (!project) return { state, added: 0, closed: 0 };
  const byId = new Map(issues.map((i) => [`gh-${repo}-${i.number}`, i]));
  let closed = 0;
  const kept = project.milestones.map((m) => {
    if (m.done || byId.get(m.id)?.state !== 'closed') return m;
    closed += 1;
    return { ...m, done: true };
  });
  const have = new Set(state.projects.flatMap((p) => p.milestones.map((m) => m.id)));
  const fresh: MilestoneItem[] = [...byId]
    .filter(([id, i]) => i.state === 'open' && !have.has(id))
    .map(([id, i]) => ({ id, title: `#${i.number} ${i.title}`, done: false, priority: 'medium', dueDate: i.dueOn ?? project.deadline ?? getLocalDateKey(new Date()) }));
  const milestones = [...kept, ...fresh];
  const progressPct = milestones.length ? Math.round((milestones.filter((m) => m.done).length / milestones.length) * 100) : project.progressPct;
  const projects = state.projects.map((p) => (p.id === project.id ? { ...p, milestones, progressPct } : p));
  return { state: { ...state, projects }, added: fresh.length, closed };
}
