import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, RefreshCw } from 'lucide-react';
import type { AiProviderConfig } from '../../types';
import { connectOpenRouter, fetchOpenRouterModels, getOpenRouter, setOpenRouterModels, testOpenRouterKey, type KeyCheck } from '../../services/openrouter';

interface OpenRouterCardProps { providers: AiProviderConfig[]; onChange: (update: (p: AiProviderConfig[]) => AiProviderConfig[]) => void }

const NOTE: Record<KeyCheck | 'idle', string> = {
  idle: 'Paste your key, then press Save and test.',
  valid: 'Key accepted. OpenRouter is now your assistant engine.',
  invalid: 'OpenRouter did not accept this key. Check it at openrouter.ai/keys.',
  unreachable: 'Could not reach OpenRouter. Check your internet connection.',
};

/** Settings card: OpenRouter API key plus a model dropdown filled from OpenRouter's live list. */
export const OpenRouterCard: React.FC<OpenRouterCardProps> = ({ providers, onChange }) => {
  const router = getOpenRouter(providers);
  const [key, setKey] = useState(router?.apiKey ?? '');
  const [find, setFind] = useState('');
  const [status, setStatus] = useState<KeyCheck | 'idle'>('idle');
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    setBusy(true);
    const live = await fetchOpenRouterModels();
    if (live.length) onChange((p) => setOpenRouterModels(p, live));
    setBusy(false);
  };
  const loaded = useRef(false);
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    void fetchOpenRouterModels().then((live) => { if (live.length) onChange((p) => setOpenRouterModels(p, live)); });
  }, [onChange]);
  const save = async () => {
    onChange((p) => connectOpenRouter(p, key));
    setStatus(key.trim() ? await testOpenRouterKey(key) : 'idle');
  };
  const all = router?.availableModels ?? [];
  const shown = all.filter((m) => m.toLowerCase().includes(find.trim().toLowerCase()));
  const pick = router?.defaultModel ?? '';
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 6 }}><KeyRound size={16} /> OpenRouter assistant</h2>
      <div className="field"><label htmlFor="or-key">OpenRouter API key (stays in your encrypted vault)</label><input id="or-key" type="password" className="input font-mono" value={key} onChange={(e) => setKey(e.target.value)} placeholder="sk-or-..." /></div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => void save()}>Save and test</button>
        <a className="btn btn-sm" href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">Get a key</a>
      </div>
      <div role="status" style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{NOTE[status]}</div>
      <div className="field"><label htmlFor="or-find">Find a model ({all.length} available)</label><input id="or-find" className="input" value={find} onChange={(e) => setFind(e.target.value)} placeholder="claude, gpt, gemini..." /></div>
      <div className="field">
        <label htmlFor="or-model" style={{ display: 'flex', justifyContent: 'space-between' }}><span>Model</span><button type="button" className="btn btn-sm" disabled={busy} onClick={() => void refresh()}><RefreshCw size={11} /> {busy ? 'Syncing...' : 'Refresh list'}</button></label>
        <select id="or-model" className="select font-mono" value={pick} onChange={(e) => onChange((p) => setOpenRouterModels(p, all, e.target.value))}>
          {(shown.includes(pick) ? shown : [pick, ...shown]).map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
    </div>
  );
};
