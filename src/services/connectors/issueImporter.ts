import type { SupervisorState } from '../../types';
import { importIssues, type GitHubIssue } from './githubIssues';

/** Applies fetched issues to the newest state and says what changed. */
export function issueImporter(state: SupervisorState, onChangeState: (update: (s: SupervisorState) => SupervisorState) => void) {
  return (repo: string, issues: GitHubIssue[]): string => {
    if (typeof repo !== 'string' || !Array.isArray(issues)) return '';
    if (!state.projects.length) return 'Add an anchor project first, then fetch again to turn them into milestones.';
    const { added, closed } = importIssues(state, repo, issues);
    onChangeState((s) => importIssues(s, repo, issues).state);
    return `${added} milestones added, ${closed} ticked off.`;
  };
}
