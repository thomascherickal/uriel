import React from 'react';
import { connectorMode, MODE_NOTES } from '../../services/connectors/connectorMode';
import { GitHubPanel, type GitHubPanelProps } from './GitHubPanel';
import { McpServerPanel } from './McpServerPanel';

export const LiveConnectorPanel: React.FC<GitHubPanelProps> = (props) => {
  const mode = connectorMode(props.selected);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: '0.8rem' }}>
        <span className={`pill ${mode === 'manual' ? '' : 'pill-emerald'}`}>{mode === 'manual' ? 'Manual' : 'Live'}</span>
        <span style={{ color: 'var(--ink-secondary)' }}>{MODE_NOTES[mode]}</span>
      </div>
      {mode === 'github' && <GitHubPanel {...props} />}
      {mode === 'mcp' && <McpServerPanel key={props.selected.id} selected={props.selected} />}
    </div>
  );
};
