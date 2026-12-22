import React, { useState } from 'react';
import { Search } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { searchState } from '../../services/search';
import type { ExplorerNodeTarget } from '../../services/explorer/types';
import { getLocalDateKey } from '../../services/scheduler/scheduleMath';

interface Props { state: SupervisorState; onChangeState: (u: (s: SupervisorState) => SupervisorState) => void; onOpen: (t: ExplorerNodeTarget) => void }

export const JournalSearchView: React.FC<Props> = ({ state, onChangeState, onOpen }) => {
  const [query, setQuery] = useState('');
  const [today] = useState(() => getLocalDateKey(new Date()));
  const entries = state.journal ?? [];
  const write = (text: string) => onChangeState((s) => ({
    ...s,
    journal: [{ date: today, text, updatedAt: new Date().toISOString() }, ...(s.journal ?? []).filter((j) => j.date !== today)],
  }));
  const hits = searchState(state, query);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}><Search size={16} /> Search</h2>
        <input className="input" aria-label="Search everything" placeholder="Projects, milestones, habits, journal..." value={query} onChange={(e) => setQuery(e.target.value)} />
        {query.trim() && hits.length === 0 && <span>No matches.</span>}
        {hits.map((h) => (
          <button key={h.id} type="button" className="btn btn-sm" style={{ justifyContent: 'flex-start', textAlign: 'left' }} onClick={() => onOpen(h.target)}><span className="pill">{h.kind}</span> {h.text}</button>
        ))}
      </div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 style={{ fontSize: '1.15rem' }}>Daily Journal</h2>
        <textarea className="input" rows={6} aria-label="Today's note" placeholder="Notes for today..." value={entries.find((j) => j.date === today)?.text ?? ''} onChange={(e) => write(e.target.value)} />
        {entries.filter((j) => j.date !== today && j.text).map((j) => (
          <div key={j.date}><strong className="font-mono">{j.date}</strong><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{j.text}</p></div>
        ))}
      </div>
    </div>
  );
};
