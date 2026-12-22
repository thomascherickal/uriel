import React, { useMemo, useState } from 'react';
import { Bot, Command, CornerDownLeft, X } from 'lucide-react';
import { parseCommandInput, type CommandAction } from '../../services/commandParser';
import { VoiceDictationButton } from '../voice/VoiceDictationButton';

interface CommandPaletteModalProps {
  onExecute: (action: CommandAction) => void;
  onAskAi?: (question: string) => void;
  onClose: () => void;
}

const EXAMPLES = [
  '+150 skips',
  'violin 45m',
  'ship app',
  'log reading 20m',
  'add milestone Final proof to Book by Friday',
  'focus 25m',
  'go mcp',
  'toggle theme',
  'theme techno',
  'save vault',
];

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  onExecute,
  onAskAi,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const parsed = useMemo(() => parseCommandInput(query), [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsed.type === 'unknown') {
      if (query.trim() && onAskAi) { onAskAi(query.trim()); onClose(); }
      return;
    }
    onExecute(parsed);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Command Palette">
      <form onSubmit={handleSubmit} className="modal-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Command size={17} style={{ color: 'var(--accent-brass)' }} />
            <strong>Command Palette (Offline Quick Capture)</strong>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close command palette">
            <X size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <input
            className="input font-mono"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type: +150 skips | violin 45m | ship app | focus 25m | go mcp..."
          />
          <VoiceDictationButton onTranscript={(t) => setQuery(t)} label="Dictate command" />
        </div>

        <div
          style={{
            padding: 10,
            borderRadius: 9,
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-strong)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span style={{ fontSize: '0.84rem' }}>{parsed.preview}</span>
          {parsed.type === 'unknown' && query.trim() && onAskAi ? (
            <button type="submit" className="btn btn-sm btn-primary"><Bot size={13} /> Ask AI</button>
          ) : (
            <button type="submit" className="btn btn-sm btn-primary" disabled={parsed.type === 'unknown'}>
              <CornerDownLeft size={13} /> Run
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" className="btn btn-sm font-mono" onClick={() => setQuery(ex)}>
              {ex}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
};
