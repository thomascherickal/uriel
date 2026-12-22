import React, { useMemo, useState } from 'react';
import { FolderTree, Search } from 'lucide-react';
import type { McpConnector } from '../../types';
import { McpCategoryTable } from '../mcp/McpCategoryTable';
import { McpDetailPane } from '../mcp/McpDetailPane';
import type { GitHubPanelProps } from '../mcp/GitHubPanel';

interface SingleMcpCategoryCardProps {
  category: McpConnector['category'];
  connectors: McpConnector[];
  onChange: (next: McpConnector[]) => void;
  onImportIssues?: GitHubPanelProps['onImportIssues'];
}

export const SingleMcpCategoryCard: React.FC<SingleMcpCategoryCardProps> = ({
  category, connectors, onChange, onImportIssues,
}) => {
  const [search, setSearch] = useState('');
  const categoryItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return connectors.filter(
      (c) => c.category === category && (!q || c.name.toLowerCase().includes(q) || c.mcpServerId.toLowerCase().includes(q)),
    );
  }, [connectors, category, search]);

  const [selectedId, setSelectedId] = useState<string>(categoryItems[0]?.id ?? '');
  const selected = categoryItems.find((c) => c.id === selectedId) ?? categoryItems[0] ?? null;
  const activeCount = categoryItems.filter((c) => c.connected).length;
  const patchTool = (id: string, patch: Partial<McpConnector>) =>
    onChange(connectors.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  return (
    <section className="card detail-single-card" aria-label={`${category} MCP Category Card`}>
      <div className="card-header" style={{ flexWrap: 'wrap', marginBottom: 0 }}>
        <div>
          <div className="eyebrow">MCP Category · Single-Card Table &amp; Inspector</div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FolderTree size={18} style={{ color: 'var(--accent-cobalt)' }} /> {category}
          </h2>
        </div>
        <span className="pill pill-emerald font-mono">{activeCount} / {categoryItems.length} Active</span>
      </div>

      <div style={{ position: 'relative' }}>
        <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
        <input className="input" style={{ paddingLeft: 32 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Filter ${category} connectors...`} />
      </div>

      <McpCategoryTable
        items={categoryItems}
        selectedId={selected?.id ?? ''}
        onSelect={setSelectedId}
        onToggleConnect={(t) => patchTool(t.id, { connected: !t.connected, permissionGranted: !t.connected })}
      />

      {selected && <McpDetailPane selected={selected} onPatch={(patch) => patchTool(selected.id, patch)} onImportIssues={onImportIssues} />}
    </section>
  );
};
