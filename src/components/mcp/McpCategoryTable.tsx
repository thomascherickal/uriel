import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, SlidersHorizontal, Wrench } from 'lucide-react';
import type { McpConnector } from '../../types';

interface McpCategoryTableProps {
  items: McpConnector[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onToggleConnect: (tool: McpConnector) => void;
}

export const McpCategoryTable: React.FC<McpCategoryTableProps> = ({
  items, selectedId, onSelect, onToggleConnect,
}) => {
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  return (
    <div className="mcp-table-wrap">
      <table className="mcp-table">
        <thead>
          <tr>
            <th style={{ width: 28 }} aria-label="Expand details" />
            <th>Connector</th>
            <th>Server ID</th>
            <th>CRUD</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((tool) => {
            const isExpanded = expandedRowId === tool.id;
            const isSelected = selectedId === tool.id;
            return (
              <React.Fragment key={tool.id}>
                <tr className={isSelected ? 'mcp-row-active' : ''}>
                  <td>
                    <button type="button" className="btn btn-sm" style={{ padding: '2px 4px' }} aria-expanded={isExpanded} aria-label={`Expand ${tool.name}`} onClick={() => setExpandedRowId(isExpanded ? null : tool.id)}>
                      {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                    </button>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{tool.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--ink-secondary)' }}>{tool.description}</div>
                  </td>
                  <td className="font-mono" style={{ fontSize: '0.72rem' }}>
                    <div>{tool.mcpServerId}</div>
                    {tool.aiVendor && <span className="pill pill-brass" style={{ marginTop: 2 }}>{tool.aiVendor}</span>}
                  </td>
                  <td>
                    <div className="mcp-crud-pills font-mono">
                      {(['create', 'read', 'update', 'delete'] as const).map((op) => (
                        <span key={op} className={`mcp-crud-dot ${tool.crudPermissions[op] ? 'on' : ''}`}>{op[0].toUpperCase()}</span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <button type="button" className={`btn btn-sm ${tool.connected ? 'btn-primary' : ''}`} onClick={() => onToggleConnect(tool)}>
                      {tool.connected ? <><CheckCircle2 size={12} /> Active</> : <><Wrench size={12} /> Off</>}
                    </button>
                  </td>
                  <td>
                    <button type="button" className="btn btn-sm" onClick={() => onSelect(tool.id)}>
                      <SlidersHorizontal size={12} /> Inspect
                    </button>
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="mcp-subrow">
                    <td colSpan={6}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, fontSize: '0.74rem' }}>
                          <span><strong>Endpoint:</strong> <code className="font-mono">{tool.endpointUrl}</code></span>
                          <span><strong>Authorized AI:</strong> {(tool.grantedAiServices ?? []).join(', ') || 'None'}</span>
                        </div>
                        <table className="mcp-subtable">
                          <thead><tr><th>Record</th><th>Status</th><th>Payload</th></tr></thead>
                          <tbody>
                            {tool.records.length === 0 ? (
                              <tr><td colSpan={3} style={{ color: 'var(--ink-muted)' }}>No cached records yet — click Inspect to add one.</td></tr>
                            ) : tool.records.map((r) => (
                              <tr key={r.id}><td><strong>{r.title}</strong></td><td className="font-mono">{r.status}</td><td>{r.payload}</td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
