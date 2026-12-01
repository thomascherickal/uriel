import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  KeyRound,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { McpConnector, McpRecord } from '../types';
import { buildAntigravityMcpBridgeJson } from '../data/mcpCatalog';

interface McpHubProps {
  connectors: McpConnector[];
  onChange: (next: McpConnector[]) => void;
}

const CATEGORIES = [
  'All',
  'Workspace & Docs',
  'Engineering & DevOps',
  'Data & Cloud',
  'Communication',
  'Design & Media',
  'Business & Ops',
] as const;

export const McpHub: React.FC<McpHubProps> = ({ connectors, onChange }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedId, setSelectedId] = useState<string>(connectors[0]?.id ?? 'gmail');

  // CRUD draft state
  const [newTitle, setNewTitle] = useState('');
  const [newStatus, setNewStatus] = useState('Active');
  const [newPayload, setNewPayload] = useState('');
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return connectors.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.mcpServerId.toLowerCase().includes(q)
      );
    });
  }, [connectors, search, category]);

  const selected = connectors.find((c) => c.id === selectedId) ?? connectors[0];
  const connectedCount = connectors.filter((c) => c.connected && c.permissionGranted).length;

  const updateTool = (id: string, patch: Partial<McpConnector>) => {
    onChange(connectors.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !newTitle.trim()) return;
    const now = new Date().toISOString();
    let updatedRecords: McpRecord[];
    if (editingRecordId) {
      updatedRecords = selected.records.map((r) =>
        r.id === editingRecordId
          ? { ...r, title: newTitle.trim(), status: newStatus.trim() || 'Active', payload: newPayload.trim(), updatedAt: now }
          : r
      );
    } else {
      updatedRecords = [
        {
          id: `${selected.id}-${Date.now()}`,
          title: newTitle.trim(),
          status: newStatus.trim() || 'Active',
          payload: newPayload.trim(),
          updatedAt: now,
        },
        ...selected.records,
      ];
    }
    updateTool(selected.id, { records: updatedRecords, lastSyncedAt: now });
    setNewTitle('');
    setNewStatus('Active');
    setNewPayload('');
    setEditingRecordId(null);
  };

  const handleDeleteRecord = (recordId: string) => {
    if (!selected) return;
    updateTool(selected.id, {
      records: selected.records.filter((r) => r.id !== recordId),
      lastSyncedAt: new Date().toISOString(),
    });
  };

  const handleExportBridge = () => {
    const json = buildAntigravityMcpBridgeJson(connectors);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'antigravity-mcp-bridge.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">Antigravity MCP Control Plane · {connectors.length} Tools Registered</div>
            <h2 style={{ fontSize: '1.3rem', marginTop: 2 }}>
              MCP Tool Connectors &amp; Encrypted CRUD Explorer
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="pill pill-emerald font-mono">
              {connectedCount} / {connectors.length} Active
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleExportBridge}>
              <Download size={14} /> Export Antigravity MCP Bridge JSON
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }}
            />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 32 MCP tools (Gmail, Notion, GitHub, Canva, Supabase...)"
            />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm ${category === cat ? 'btn-primary' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Left: 32 Tools Registry */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 8, maxHeight: 540, overflowY: 'auto', paddingRight: 4 }}>
            {filtered.map((tool) => {
              const isSelected = selected?.id === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(tool.id);
                    setEditingRecordId(null);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: 11,
                    borderRadius: 11,
                    cursor: 'pointer',
                    background: isSelected
                      ? 'var(--accent-brass-soft)'
                      : 'var(--bg-canvas)',
                    border: isSelected
                      ? '1px solid var(--accent-brass)'
                      : '1px solid var(--border-hairline)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: '0.86rem' }}>{tool.name}</strong>
                    {tool.connected && tool.permissionGranted ? (
                      <CheckCircle2 size={14} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
                    ) : (
                      <Wrench size={13} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
                    )}
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>
                    {tool.mcpServerId}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>
                      {tool.records.length} items
                    </span>
                    <span className={`pill ${tool.connected ? 'pill-emerald' : ''}`} style={{ fontSize: '0.66rem', padding: '1px 6px' }}>
                      {tool.connected ? 'ON' : 'OFF'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Tool Config + Live CRUD Explorer */}
          {selected && (
            <div
              style={{
                padding: 16,
                borderRadius: 12,
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-hairline)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <div className="eyebrow">{selected.category} · {selected.mcpServerId}</div>
                  <h3 style={{ fontSize: '1.15rem', marginTop: 2 }}>{selected.name}</h3>
                  <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                    {selected.description}
                  </p>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${selected.connected ? 'btn-primary' : ''}`}
                  onClick={() =>
                    updateTool(selected.id, {
                      connected: !selected.connected,
                      permissionGranted: !selected.connected ? true : selected.permissionGranted,
                      lastSyncedAt: new Date().toISOString(),
                    })
                  }
                >
                  {selected.connected ? 'Connected' : 'Connect Tool'}
                </button>
              </div>

              {/* Permission & CRUD matrix */}
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selected.permissionGranted}
                    onChange={(e) => updateTool(selected.id, { permissionGranted: e.target.checked })}
                  />
                  <ShieldCheck size={15} style={{ color: 'var(--accent-emerald)' }} />
                  Grant Antigravity &amp; Digital Supervisor explicit access permission
                </label>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.78rem' }}>
                  {(['create', 'read', 'update', 'delete'] as const).map((op) => (
                    <label key={op} style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={selected.crudPermissions[op]}
                        onChange={(e) =>
                          updateTool(selected.id, {
                            crudPermissions: {
                              ...selected.crudPermissions,
                              [op]: e.target.checked,
                            },
                          })
                        }
                      />
                      <span className="font-mono">{op.toUpperCase()}</span>
                    </label>
                  ))}
                </div>

                <div className="grid-2">
                  <div className="field">
                    <label>MCP / REST Endpoint</label>
                    <input
                      className="input font-mono"
                      value={selected.endpointUrl}
                      onChange={(e) => updateTool(selected.id, { endpointUrl: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <KeyRound size={12} /> API Key / Token (Encrypted in Vault)
                    </label>
                    <input
                      type="password"
                      className="input font-mono"
                      value={selected.apiKey}
                      onChange={(e) => updateTool(selected.id, { apiKey: e.target.value })}
                      placeholder="Stored only in AES-256-GCM vault"
                    />
                  </div>
                </div>
              </div>

              {/* CRUD Explorer */}
              <div>
                <div className="eyebrow" style={{ marginBottom: 8 }}>
                  Local Encrypted CRUD Data ({selected.records.length} Records)
                </div>

                <form onSubmit={handleSaveRecord} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                  <div className="grid-2">
                    <input
                      className="input"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder={`New ${selected.name} record title...`}
                      required
                    />
                    <input
                      className="input"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      placeholder="Status (e.g. Active, Due Dec 15)"
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="input"
                      value={newPayload}
                      onChange={(e) => setNewPayload(e.target.value)}
                      placeholder="Record notes, metadata, or JSON payload..."
                    />
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={editingRecordId ? !selected.crudPermissions.update : !selected.crudPermissions.create}
                    >
                      <Plus size={14} /> {editingRecordId ? 'Update' : 'Create'}
                    </button>
                  </div>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
                  {selected.records.length === 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', padding: 10 }}>
                      No records yet. Use Create above or sync via Antigravity MCP Bridge.
                    </div>
                  ) : (
                    selected.records.map((rec) => (
                      <div
                        key={rec.id}
                        style={{
                          padding: 10,
                          borderRadius: 9,
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{rec.title}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                            {rec.payload}
                          </div>
                          <span className="pill pill-cobalt" style={{ marginTop: 5 }}>{rec.status}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            disabled={!selected.crudPermissions.update}
                            onClick={() => {
                              setEditingRecordId(rec.id);
                              setNewTitle(rec.title);
                              setNewStatus(rec.status);
                              setNewPayload(rec.payload);
                            }}
                            title="Edit record"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            disabled={!selected.crudPermissions.delete}
                            onClick={() => handleDeleteRecord(rec.id)}
                            title={
                              selected.crudPermissions.delete
                                ? 'Delete record'
                                : 'Enable DELETE permission above to remove records'
                            }
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
