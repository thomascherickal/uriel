import React, { useState } from 'react';
import { Edit3, KeyRound, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import type { McpRecord } from '../../types';
import { LiveConnectorPanel } from './LiveConnectorPanel';
import type { GitHubPanelProps } from './GitHubPanel';

type McpDetailPaneProps = GitHubPanelProps;

export const McpDetailPane: React.FC<McpDetailPaneProps> = ({ selected, onPatch, onImportIssues }) => {
  const [newTitle, setNewTitle] = useState('');
  const [newStatus, setNewStatus] = useState('Active');
  const [newPayload, setNewPayload] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const now = new Date().toISOString();
    const records: McpRecord[] = editingId
      ? selected.records.map((r) => (r.id === editingId ? { ...r, title: newTitle.trim(), status: newStatus.trim() || 'Active', payload: newPayload.trim(), updatedAt: now } : r))
      : [{ id: `${selected.id}-${Date.now()}`, title: newTitle.trim(), status: newStatus.trim() || 'Active', payload: newPayload.trim(), updatedAt: now }, ...selected.records];
    onPatch({ records, lastSyncedAt: now });
    setNewTitle(''); setNewStatus('Active'); setNewPayload(''); setEditingId(null);
  };

  return (
    <div style={{ padding: 16, borderRadius: 12, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div><div className="eyebrow">{selected.category} · {selected.mcpServerId}</div><h3 style={{ fontSize: '1.1rem', marginTop: 2 }}>{selected.name}</h3></div>
        <button type="button" className={`btn btn-sm ${selected.connected ? 'btn-primary' : ''}`} onClick={() => onPatch({ connected: !selected.connected, permissionGranted: !selected.connected ? true : selected.permissionGranted, lastSyncedAt: new Date().toISOString() })}>{selected.connected ? 'Connected' : 'Connect'}</button>
      </div>
      <div style={{ padding: 10, borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', fontWeight: 600 }}><input type="checkbox" checked={selected.permissionGranted} onChange={(e) => onPatch({ permissionGranted: e.target.checked })} /><ShieldCheck size={14} style={{ color: 'var(--accent-emerald)' }} /> Grant Antigravity CRUD access</label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.76rem' }}>
          {(['create', 'read', 'update', 'delete'] as const).map((op) => (
            <label key={op} style={{ display: 'flex', alignItems: 'center', gap: 4 }}><input type="checkbox" checked={selected.crudPermissions[op]} onChange={(e) => onPatch({ crudPermissions: { ...selected.crudPermissions, [op]: e.target.checked } })} /><span className="font-mono">{op.toUpperCase()}</span></label>
          ))}
        </div>
        <div className="grid-2">
          <input className="input font-mono" value={selected.endpointUrl} onChange={(e) => onPatch({ endpointUrl: e.target.value })} placeholder="Endpoint URL" />
          <input type="password" className="input font-mono" value={selected.apiKey} onChange={(e) => onPatch({ apiKey: e.target.value })} placeholder="API Key (Encrypted)" aria-label="MCP API Key" />
        </div>
      </div>
      <LiveConnectorPanel key={selected.id} selected={selected} onPatch={onPatch} onImportIssues={onImportIssues} />
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="grid-2"><input className="input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={`New ${selected.name} record...`} required /><input className="input" value={newStatus} onChange={(e) => setNewStatus(e.target.value)} placeholder="Status" /></div>
        <div style={{ display: 'flex', gap: 6 }}><input className="input" value={newPayload} onChange={(e) => setNewPayload(e.target.value)} placeholder="Payload / notes..." /><button type="submit" className="btn btn-primary btn-sm" disabled={editingId ? !selected.crudPermissions.update : !selected.crudPermissions.create}><Plus size={14} /> {editingId ? 'Update' : 'Create'}</button></div>
      </form>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
        {selected.records.map((rec) => (
          <div key={rec.id} style={{ padding: 9, borderRadius: 9, background: 'var(--bg-surface)', border: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <div><strong style={{ fontSize: '0.83rem' }}>{rec.title}</strong><div style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>{rec.payload}</div></div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button type="button" className="btn btn-sm" disabled={!selected.crudPermissions.update} onClick={() => { setEditingId(rec.id); setNewTitle(rec.title); setNewStatus(rec.status); setNewPayload(rec.payload); }}><Edit3 size={12} /></button>
              <button type="button" className="btn btn-sm btn-danger" disabled={!selected.crudPermissions.delete} onClick={() => onPatch({ records: selected.records.filter((r) => r.id !== rec.id) })}><Trash2 size={12} /></button>
            </div>
          </div>
        ))}
      </div>
      <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 5 }}><KeyRound size={11} /> Keys stay in store/vault.dsv on this device</span>
    </div>
  );
};
