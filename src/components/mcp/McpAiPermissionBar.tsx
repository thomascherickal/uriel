import React from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';
import type { AiProviderConfig, AiProviderId, McpConnector } from '../../types';
import { countVendorProducts, getConnectedAiServiceIds } from '../../services/mcpPermissions';

interface McpAiPermissionBarProps {
  providers: AiProviderConfig[];
  connectors: McpConnector[];
  onSyncAll: () => void;
  onToggleAiService: (aiId: AiProviderId, allow: boolean) => void;
}

export const McpAiPermissionBar: React.FC<McpAiPermissionBarProps> = ({
  providers, connectors, onSyncAll, onToggleAiService,
}) => {
  const connectedIds = getConnectedAiServiceIds(providers);
  const connectedProviders = providers.filter((p) => connectedIds.includes(p.id));

  return (
    <div style={{ padding: 12, borderRadius: 12, background: 'var(--bg-canvas)', border: '1px solid var(--border-strong)', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={16} style={{ color: 'var(--accent-emerald)' }} />
          <div>
            <strong style={{ fontSize: '0.88rem' }}>Connected AI Services MCP Permissions</strong>
            <div style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
              Auto-enables all ecosystem products for connected AI engines (e.g., Claude &amp; Gemini)
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-sm btn-primary" onClick={onSyncAll}>
          <Sparkles size={13} /> Sync Connected AI Products
        </button>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {connectedProviders.map((prov) => {
          const stats = countVendorProducts(connectors, prov.id);
          const allAllowed = stats.total === 0 ? true : stats.enabled === stats.total;
          return (
            <button
              key={prov.id}
              type="button"
              className={`btn btn-sm ${allAllowed ? 'btn-primary' : ''}`}
              onClick={() => onToggleAiService(prov.id, !allAllowed)}
            >
              {prov.name}: {stats.enabled}/{stats.total} Products {allAllowed ? 'Enabled' : 'Paused'}
            </button>
          );
        })}
      </div>
    </div>
  );
};
