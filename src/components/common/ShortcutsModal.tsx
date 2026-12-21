import React from 'react';
import { Keyboard, X } from 'lucide-react';
import { SHORTCUTS } from '../../hooks/useGlobalShortcuts';

export const ShortcutsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
    <div className="modal-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Keyboard size={17} /> Keyboard Shortcuts</strong>
        <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close keyboard shortcuts"><X size={14} /></button>
      </div>
      <table style={{ width: '100%', fontSize: '0.86rem', borderCollapse: 'collapse' }}>
        <tbody>
          {SHORTCUTS.map(([keys, action]) => (
            <tr key={keys}>
              <td style={{ padding: '6px 10px 6px 0', whiteSpace: 'nowrap' }}><kbd className="font-mono">{keys}</kbd></td>
              <td style={{ padding: '6px 0' }}>{action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
export { useGlobalShortcuts } from '../../hooks/useGlobalShortcuts';
