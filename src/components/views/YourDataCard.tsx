import React from 'react';
import { CalendarDays, FileJson, Smartphone } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { buildDeadlinesIcs, buildPortableExport, downloadText } from '../../services/dataPortability';
import { packVault, withoutSecrets } from '../../lib/vaultFormat';

const today = () => new Date().toISOString().slice(0, 10);
const syncFile = (state: SupervisorState) => JSON.stringify(packVault(withoutSecrets(state), state.profile.email), null, 2);

export const YourDataCard: React.FC<{ state: SupervisorState }> = ({ state }) => {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <h2 style={{ fontSize: '1.15rem' }}>Your Data, Your Formats</h2>
      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
        Take your data anywhere. The JSON copy is readable, so keep it somewhere safe. API keys and tokens are always removed from it.
      </p>
      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
        <strong>Sync without the internet:</strong> export a sync file, move it by USB, Bluetooth or AirDrop, then choose “Merge Another .dsv Disk File” on the other device. Do the same in the other direction to bring both up to date. Deleted items can come back from the other copy.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => downloadText(syncFile(state), `uriel-sync-${today()}.dsv`, 'application/json')}>
          <Smartphone size={14} /> Export Sync File (no keys)
        </button>
        <button type="button" className="btn btn-sm" onClick={() => downloadText(buildPortableExport(state), `uriel-data-${today()}.json`, 'application/json')}>
          <FileJson size={14} /> Export Readable JSON
        </button>
        <button type="button" className="btn btn-sm" onClick={() => downloadText(buildDeadlinesIcs(state.projects), `uriel-deadlines-${today()}.ics`, 'text/calendar')}>
          <CalendarDays size={14} /> Export Deadlines to Calendar (.ics)
        </button>
      </div>
    </div>
  );
};
