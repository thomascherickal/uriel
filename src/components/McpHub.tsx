import React, { useMemo, useState } from 'react';
import { Download, FolderTree, Search } from 'lucide-react';
import type { AiProviderConfig, McpConnector } from '../types';
import { buildAntigravityMcpBridgeJson } from '../data/mcpCatalog';
import { syncMcpPermissionsForConnectedAi, toggleAiServiceMcpPermission } from '../services/mcpPermissions';
import { TreeNodeCard } from './common/TreeNodeCard';
import { McpDetailPane } from './mcp/McpDetailPane';
import { McpAiPermissionBar } from './mcp/McpAiPermissionBar';
import { McpCategoryTable } from './mcp/McpCategoryTable';

interface McpHubProps {
  connectors: McpConnector[];
  aiProviders?: AiProviderConfig[];
  onChange: (next: McpConnector[]) => void;
}

const EMPTY_PROVIDERS: AiProviderConfig[] = [];
const CATEGORIES: Array<'All' | McpConnector['category']> = [
  'All', 'Engineering & DevOps', 'Data & Cloud', 'Workspace & Docs', 'Communication', 'Design & Media', 'Business & Ops',
];

export const McpHub: React.FC<McpHubProps> = ({ connectors, aiProviders = EMPTY_PROVIDERS, onChange }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | McpConnector['category']>('All');
  const [selectedId, setSelectedId] = useState<string>(connectors[0]?.id ?? 'claude-code');

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map = new Map<McpConnector['category'], McpConnector[]>();
    for (const c of connectors) {
      if (category !== 'All' && c.category !== category) continue;
      if (q && !c.name.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q) && !c.mcpServerId.toLowerCase().includes(q)) continue;
      const list = map.get(c.category) ?? [];
      list.push(c);
      map.set(c.category, list);
    }
    return Array.from(map.entries());
  }, [connectors, search, category]);

  const selected = connectors.find((c) => c.id === selectedId) ?? connectors[0];
  const connectedCount = connectors.filter((c) => c.connected && c.permissionGranted).length;
  const patchTool = (id: string, patch: Partial<McpConnector>) => onChange(connectors.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const handleExportBridge = () => {
    const blob = new Blob([buildAntigravityMcpBridgeJson(connectors)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'antigravity-mcp-bridge.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card-header" style={{ flexWrap: 'wrap', marginBottom: 0 }}>
        <div>
          <div className="eyebrow">Antigravity MCP Control Plane · {connectors.length} Tools Registered</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2 }}>MCP Nested Tree &amp; Table Explorer</h2>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="pill pill-emerald font-mono">{connectedCount} / {connectors.length} Active</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleExportBridge}><Download size={14} /> Export MCP Bridge JSON</button>
        </div>
      </div>

      {aiProviders.length > 0 && (
        <McpAiPermissionBar providers={aiProviders} connectors={connectors} onSyncAll={() => onChange(syncMcpPermissionsForConnectedAi(aiProviders, connectors))} onToggleAiService={(aiId, allow) => onChange(toggleAiServiceMcpPermission(connectors, aiId, allow))} />
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
          <input className="input" style={{ paddingLeft: 34 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${connectors.length} MCP connectors...`} />
        </div>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {CATEGORIES.map((cat) => <button key={cat} type="button" className={`btn btn-sm ${category === cat ? 'btn-primary' : ''}`} onClick={() => setCategory(cat)}>{cat}</button>)}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {grouped.map(([catName, items], idx) => (
          <TreeNodeCard key={`${catName}-${Boolean(search.trim())}`} level={1} defaultOpen={idx === 0 || Boolean(search.trim())} icon={<FolderTree size={15} />} title={catName} subtitle={`${items.filter((i) => i.connected).length} active of ${items.length} connectors — expand rows for nested record sub-tables`} badge={`${items.length} Tools`} badgeTone="cobalt">
            <McpCategoryTable items={items} selectedId={selected?.id ?? ''} onSelect={setSelectedId} onToggleConnect={(t) => patchTool(t.id, { connected: !t.connected, permissionGranted: !t.connected })} />
          </TreeNodeCard>
        ))}
      </div>

      {selected && <McpDetailPane selected={selected} onPatch={(patch) => patchTool(selected.id, patch)} />}
    </div>
  );
};
