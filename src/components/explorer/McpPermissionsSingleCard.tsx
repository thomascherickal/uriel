import React from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import type { AiProviderConfig, McpConnector } from '../../types';
import { buildAntigravityMcpBridgeJson } from '../../data/mcpCatalog';
import { syncMcpPermissionsForConnectedAi, toggleAiServiceMcpPermission } from '../../services/mcpPermissions';
import { McpAiPermissionBar } from '../mcp/McpAiPermissionBar';

interface McpPermissionsSingleCardProps {
  providers: AiProviderConfig[];
  connectors: McpConnector[];
  onChange: (next: McpConnector[]) => void;
}

export const McpPermissionsSingleCard: React.FC<McpPermissionsSingleCardProps> = ({
  providers, connectors, onChange,
}) => {
  const activeCount = connectors.filter((c) => c.connected && c.permissionGranted).length;

  const handleExport = () => {
    const blob = new Blob([buildAntigravityMcpBridgeJson(connectors)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'antigravity-mcp-bridge.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  return (
    <section className="card detail-single-card" aria-label="MCP AI Permissions Card">
      <div className="card-header" style={{ flexWrap: 'wrap', marginBottom: 0 }}>
        <div>
          <div className="eyebrow">Antigravity MCP Control Plane · {connectors.length} Tools Registered</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={19} style={{ color: 'var(--accent-emerald)' }} /> AI Permissions &amp; Bridge Export
          </h2>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="pill pill-emerald font-mono">{activeCount} / {connectors.length} Active</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleExport}><Download size={14} /> Export MCP Bridge JSON</button>
        </div>
      </div>

      <McpAiPermissionBar
        providers={providers}
        connectors={connectors}
        onSyncAll={() => onChange(syncMcpPermissionsForConnectedAi(providers, connectors))}
        onToggleAiService={(aiId, allow) => onChange(toggleAiServiceMcpPermission(connectors, aiId, allow))}
      />
    </section>
  );
};
