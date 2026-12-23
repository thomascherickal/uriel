import React from 'react';
import { CheckCircle2, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
import type { AiProviderConfig } from '../../types';
import { mergeModelOptions } from '../../lib/aiClient';
import { AdvancedOnly } from '../common/UiMode';

interface AiConfigPaneProps {
  selected: AiProviderConfig;
  refreshingModels?: boolean;
  onToggleDefault: () => void;
  onRefreshModels?: () => void;
  onPatch: (patch: Partial<AiProviderConfig>) => void;
}

export const AiConfigPane: React.FC<AiConfigPaneProps> = ({
  selected, refreshingModels = false, onToggleDefault, onRefreshModels, onPatch,
}) => {
  const modelOptions = mergeModelOptions(selected.defaultModel, [], selected.availableModels ?? []);

  return (
    <div style={{ padding: 16, borderRadius: 12, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <h3 style={{ fontSize: '1.05rem' }}>{selected.name} Configuration</h3>
        <button type="button" className={`btn btn-sm ${selected.isDefault ? 'btn-primary' : ''}`} onClick={onToggleDefault}>
          <CheckCircle2 size={14} /> {selected.isDefault ? 'Default Engine (On)' : 'Add as Default'}
        </button>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
        <input type="checkbox" checked={selected.permissionGranted} onChange={(e) => onPatch({ permissionGranted: e.target.checked })} />
        <ShieldCheck size={15} style={{ color: 'var(--accent-emerald)' }} /> Grant permission to access {selected.name}
      </label>
      <div className="field">
        <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}><KeyRound size={12} /> API Key (stays on this device)</label>
        <input type="password" className="input font-mono" value={selected.apiKey} onChange={(e) => onPatch({ apiKey: e.target.value })} placeholder="sk-..." />
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="ai-model-select" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Latest Model ({modelOptions.length})</span>
            {onRefreshModels && (
              <button type="button" className="btn btn-sm" style={{ padding: '2px 7px', fontSize: '0.7rem' }} disabled={refreshingModels} onClick={onRefreshModels}>
                <RefreshCw size={11} /> {refreshingModels ? 'Syncing...' : 'Refresh'}
              </button>
            )}
          </label>
          <select id="ai-model-select" aria-label="Latest Model" className="select font-mono" value={selected.defaultModel} onChange={(e) => onPatch({ defaultModel: e.target.value })}>
            {modelOptions.map((modelId) => (
              <option key={modelId} value={modelId}>{modelId}</option>
            ))}
          </select>
        </div>
      </div>
      <AdvancedOnly title="endpoint and system directive">
        <div className="field"><label>Endpoint URL</label><input className="input font-mono" value={selected.endpointUrl} onChange={(e) => onPatch({ endpointUrl: e.target.value })} /></div>
        <div className="field"><label>Supervisor System Directive</label><textarea className="textarea" value={selected.customSystemDirective} onChange={(e) => onPatch({ customSystemDirective: e.target.value })} /></div>
      </AdvancedOnly>
    </div>
  );
};
