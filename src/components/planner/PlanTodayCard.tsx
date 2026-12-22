import React, { useState } from 'react';
import { Wand2 } from 'lucide-react';
import type { SupervisorState, TimeBlock } from '../../types';
import { buildDayPlan } from '../../services/planner';
import { calendarBlocks } from '../../services/calendarImport';

interface Props { state: SupervisorState; onAccept: (blocks: TimeBlock[]) => void }

export const PlanTodayCard: React.FC<Props> = ({ state, onAccept }) => {
  const [plan, setPlan] = useState<TimeBlock[] | null>(null);
  const canOpen = plan?.length === 0 && state.timeBlocks.some((b) => !b.locked && !b.plannedFor);
  const [note, setNote] = useState('');
  const importCalendar = async (file: File | undefined) => {
    if (!file) return;
    const fresh = calendarBlocks(await file.text()).filter((b) => !state.timeBlocks.some((t) => t.title === b.title && t.start === b.start));
    onAccept(fresh);
    setPlan(null);
    setNote(`Added ${fresh.length} events for today from ${file.name}.`);
  };
  const drop = (id: string) => setPlan((p) => p!.filter((b) => b.id !== id));
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: '1.15rem' }}>Today Planner</h2>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => setPlan(buildDayPlan(state))}><Wand2 size={14} /> Plan my day</button>
      </div>
      <label style={{ fontSize: '0.8rem' }}>Import today&apos;s meetings (.ics): <input type="file" accept=".ics,text/calendar" onChange={(e) => importCalendar(e.target.files?.[0])} /></label>
      {note && <p style={{ margin: 0 }}>{note}</p>}
      {plan?.length === 0 && <p style={{ margin: 0 }}>Nothing new fits in the rest of today&apos;s working hours.</p>}
      {canOpen && <button type="button" className="btn btn-sm" onClick={() => setPlan(buildDayPlan(state, new Date(), true))}>Plan inside unlocked blocks</button>}
      {plan?.map((b) => (
        <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <span><span className="font-mono">{b.start}–{b.end}</span> {b.title} <span className="pill">{b.pillar}</span></span>
          <button type="button" className="btn btn-sm" onClick={() => drop(b.id)} aria-label={`Remove ${b.title}`}>Remove</button>
        </div>
      ))}
      {plan && plan.length > 0 && (
        <button type="button" className="btn btn-sm" onClick={() => { onAccept(plan); setPlan(null); }}>Add {plan.length} to today</button>
      )}
    </div>
  );
};
