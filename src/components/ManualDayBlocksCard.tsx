import React, { useState } from 'react';
import { Clock, Lock, Plus, Trash2 } from 'lucide-react';
import type { TimeBlock } from '../types';
import { suggestNextBlockWindow } from '../services/autoPopulate';
import { TreeNodeCard } from './common/TreeNodeCard';

interface ManualDayBlocksCardProps {
  blocks: TimeBlock[];
  onAdd: (block: Omit<TimeBlock, 'id'>) => void;
  onUpdate: (id: string, patch: Partial<TimeBlock>) => void;
  onDelete: (id: string) => void;
}

export const ManualDayBlocksCard: React.FC<ManualDayBlocksCardProps> = ({
  blocks, onAdd, onUpdate, onDelete,
}) => {
  const suggested = suggestNextBlockWindow(blocks);
  const [title, setTitle] = useState('');
  const [start, setStart] = useState(suggested.start);
  const [end, setEnd] = useState(suggested.end);
  const [pillar, setPillar] = useState('Deep Work');

  const handleAdd = () => {
    if (!title.trim()) return;
    const nextBlocks = [...blocks, { id: 'tmp', title: title.trim(), start, end, pillar }];
    onAdd({ title: title.trim(), start, end, pillar, locked: false, done: false, frequency: 'daily' });
    const nextSlot = suggestNextBlockWindow(nextBlocks);
    setStart(nextSlot.start); setEnd(nextSlot.end);
    setTitle('');
  };

  return (
    <TreeNodeCard
      level={1}
      defaultOpen={true}
      icon={<Clock size={16} />}
      title="Manual Day Time Blocks"
      subtitle="Set exact start and end times locally — zero Google Calendar dependency"
      badge={`${blocks.length} Blocks`}
      badgeTone="cobalt"
    >
      <div className="grid-4" style={{ padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
        <div className="field"><label>Start</label><input type="time" className="input font-mono" value={start} onChange={(e) => setStart(e.target.value)} /></div>
        <div className="field"><label>End</label><input type="time" className="input font-mono" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
        <div className="field"><label>Block Title</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Book Editing Sprint" /></div>
        <div className="field"><label>Pillar</label><div style={{ display: 'flex', gap: 6 }}><input className="input" value={pillar} onChange={(e) => setPillar(e.target.value)} /><button type="button" className="btn btn-primary btn-sm" aria-label="Add time block" onClick={handleAdd}><Plus size={14} /></button></div></div>
      </div>

      {blocks.map((tb) => (
        <TreeNodeCard
          key={tb.id}
          level={2}
          title={`${tb.start}–${tb.end} · ${tb.title}`}
          subtitle={`${tb.pillar} · ${tb.frequency ?? 'daily'}`}
          badge={tb.locked ? 'Locked' : tb.pillar}
          badgeTone={tb.locked ? 'brass' : 'neutral'}
          actions={
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {tb.locked && <Lock size={12} style={{ color: 'var(--accent-brass)' }} />}
              <button type="button" className="btn btn-sm btn-danger" aria-label={`Delete ${tb.title}`} onClick={() => onDelete(tb.id)}><Trash2 size={12} /></button>
            </div>
          }
        >
          <div className="grid-4">
            <div className="field"><label>Start</label><input type="time" className="input font-mono" value={tb.start} onChange={(e) => onUpdate(tb.id, { start: e.target.value })} /></div>
            <div className="field"><label>End</label><input type="time" className="input font-mono" value={tb.end} onChange={(e) => onUpdate(tb.id, { end: e.target.value })} /></div>
            <div className="field"><label>Title</label><input className="input" value={tb.title} onChange={(e) => onUpdate(tb.id, { title: e.target.value })} /></div>
            <div className="field"><label>Max Mins</label><input type="number" min={5} className="input font-mono" value={tb.maxDurationMinutes ?? ''} onChange={(e) => onUpdate(tb.id, { maxDurationMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
          </div>
        </TreeNodeCard>
      ))}
    </TreeNodeCard>
  );
};
