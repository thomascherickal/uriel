import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Search, Wrench } from 'lucide-react';
import type { McpConnector } from '../types';
import { buildAntigravityMcpBridgeJson } from '../data/mcpCatalog';
import { McpDetailPane } from './mcp/McpDetailPane';

interface McpHubProps {
  connectors: McpConnector[];
  onChange: (next: McpConnector[]) => void;
}

const CATEGORIES = ['All', 'Workspace & Docs', 'Engineering & DevOps', 'Data & Cloud', 'Communication', 'Design & Media', 'Business & Ops'] as const;

export const McpHub: React.FC<McpHubProps> = ({ connectors, onChange }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedId, setSelectedId] = useState<string>(connectors[0]?.id ?? 'gmail');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return connectors.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      return !q || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.mcpServerId.toLowerCase().includes(q);
    });
  }, [connectors, search, category]);

  const selected = connectors.find((c) => c.id === selectedId) ?? connectors[0];
  const connectedCount = connectors.filter((c) => c.connected && c.permissionGranted).length;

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
          <h2 style={{ fontSize: '1.3rem', marginTop: 2 }}>MCP Tool Connectors &amp; Encrypted CRUD Explorer</h2>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="pill pill-emerald font-mono">{connectedCount} / {connectors.length} Active</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleExportBridge}><Download size={14} /> Export MCP Bridge JSON</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
          <input className="input" style={{ paddingLeft: 34 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search 32 MCP tools..." />
        </div>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {CATEGORIES.map((cat) => <button key={cat} type="button" className={`btn btn-sm ${category === cat ? 'btn-primary' : ''}`} onClick={() => setCategory(cat)}>{cat}</button>)}
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8, maxHeight: 520, overflowY: 'auto', paddingRight: 4 }}>
          {filtered.map((tool) => (
            <button key={tool.id} type="button" onClick={() => setSelectedId(tool.id)} style={{ textAlign: 'left', padding: 10, borderRadius: 10, cursor: 'pointer', background: selected?.id === tool.id ? 'var(--accent-brass-soft)' : 'var(--bg-canvas)', border: selected?.id === tool.id ? '1px solid var(--accent-brass)' : '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><strong style={{ fontSize: '0.84rem' }}>{tool.name}</strong>{tool.connected ? <CheckCircle2 size={13} style={{ color: 'var(--accent-emerald)' }} /> : <Wrench size={12} style={{ color: 'var(--ink-muted)' }} />}</div>
              <div className="font-mono" style={{ fontSize: '0.67rem', color: 'var(--ink-muted)' }}>{tool.mcpServerId}</div>
            </button>
          ))}
        </div>
        {selected && <McpDetailPane selected={selected} onPatch={(patch) => onChange(connectors.map((c) => (c.id === selected.id ? { ...c, ...patch } : c)))} />}
      </div>
    </div>
  );
};
