import React, { useState } from 'react';
import type { McpConnector } from '../../types';
import { fetchIssues, type GitHubIssue } from '../../services/connectors/githubIssues';

export interface GitHubPanelProps {
  selected: McpConnector;
  onPatch: (patch: Partial<McpConnector>) => void;
  onImportIssues?: (repo: string, issues: GitHubIssue[]) => string;
}

export const GitHubPanel: React.FC<GitHubPanelProps> = ({ selected, onPatch, onImportIssues }) => {
  const [repo, setRepo] = useState('');
  const [status, setStatus] = useState('');
  const fetchNow = async () => {
    setStatus('Fetching issues…');
    try {
      const issues = await fetchIssues(repo, selected.apiKey);
      const now = new Date().toISOString();
      const records = issues.map((i) => ({ id: `gh-${repo.trim()}-${i.number}`, title: `#${i.number} ${i.title}`, status: i.state, payload: i.dueOn ? `Due ${i.dueOn}` : '', updatedAt: now }));
      onPatch({ records, lastSyncedAt: now });
      setStatus(`${issues.length} issues fetched. ${onImportIssues?.(repo.trim(), issues) ?? ''}`.trim());
    } catch (error) {
      setStatus((error as Error).message);
    }
  };

  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
      <input className="input font-mono" style={{ flex: 1, minWidth: 180 }} value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="owner/repository" aria-label="GitHub repository" />
      <button type="button" className="btn btn-primary btn-sm" disabled={!repo.trim()} onClick={() => void fetchNow()}>Fetch issues into milestones</button>
      {status && <span role="status" style={{ fontSize: '0.78rem', flexBasis: '100%' }}>{status}</span>}
    </div>
  );
};
