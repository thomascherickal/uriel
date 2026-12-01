import React from 'react';
import { X } from 'lucide-react';
import type { FrequencyCadence, MilestoneItem, TimeBlock } from '../../types';
import { FREQUENCY_OPTIONS } from '../../services/supervisorState';

interface RailInlineEditorsProps {
  editingBlock: TimeBlock | null;
  editingMilestone: (MilestoneItem & { projectId: string }) | null;
  onCloseBlock: () => void;
  onCloseMilestone: () => void;
  onUpdateTimeBlock?: (blockId: string, patch: Partial<TimeBlock>) => void;
  onUpdateMilestone?: (projectId: string, milestoneId: string, patch: Partial<MilestoneItem>) => void;
}

export const RailInlineEditors: React.FC<RailInlineEditorsProps> = ({
  editingBlock, editingMilestone, onCloseBlock, onCloseMilestone, onUpdateTimeBlock, onUpdateMilestone,
}) => (
  <>
    {editingMilestone && onUpdateMilestone && (
      <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="eyebrow">Edit Milestone Timing, Frequency &amp; Limit — {editingMilestone.title}</span>
          <button type="button" className="btn btn-sm" onClick={onCloseMilestone}><X size={13} /> Done</button>
        </div>
        <div className="grid-4">
          <div className="field"><label>Due Date</label><input type="date" className="input font-mono" value={editingMilestone.dueDate} onChange={(e) => onUpdateMilestone(editingMilestone.projectId, editingMilestone.id, { dueDate: e.target.value })} /></div>
          <div className="field"><label>Scheduled Time</label><input type="time" className="input font-mono" value={editingMilestone.scheduledTime ?? ''} onChange={(e) => onUpdateMilestone(editingMilestone.projectId, editingMilestone.id, { scheduledTime: e.target.value || undefined })} /></div>
          <div className="field">
            <label>Frequency</label>
            <select className="select" value={editingMilestone.frequency ?? 'once'} onChange={(e) => onUpdateMilestone(editingMilestone.projectId, editingMilestone.id, { frequency: e.target.value as FrequencyCadence })}>
              {FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="field"><label>Time Limit (mins)</label><input type="number" min={5} className="input font-mono" value={editingMilestone.timeLimitMinutes ?? ''} onChange={(e) => onUpdateMilestone(editingMilestone.projectId, editingMilestone.id, { timeLimitMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
        </div>
      </div>
    )}
    {editingBlock && onUpdateTimeBlock && (
      <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="eyebrow">Edit Time Block — {editingBlock.title}</span>
          <button type="button" className="btn btn-sm" onClick={onCloseBlock}><X size={13} /> Done</button>
        </div>
        <div className="grid-4">
          <div className="field"><label>Start</label><input type="time" className="input font-mono" value={editingBlock.start} onChange={(e) => onUpdateTimeBlock(editingBlock.id, { start: e.target.value })} /></div>
          <div className="field"><label>End</label><input type="time" className="input font-mono" value={editingBlock.end} onChange={(e) => onUpdateTimeBlock(editingBlock.id, { end: e.target.value })} /></div>
          <div className="field">
            <label>Frequency</label>
            <select className="select" value={editingBlock.frequency ?? 'daily'} onChange={(e) => onUpdateTimeBlock(editingBlock.id, { frequency: e.target.value as FrequencyCadence })}>
              {FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="field"><label>Max Limit (mins)</label><input type="number" min={5} className="input font-mono" value={editingBlock.maxDurationMinutes ?? ''} onChange={(e) => onUpdateTimeBlock(editingBlock.id, { maxDurationMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={Boolean(editingBlock.locked)} onChange={(e) => onUpdateTimeBlock(editingBlock.id, { locked: e.target.checked })} />
          Lock this time block as non-negotiable
        </label>
      </div>
    )}
  </>
);
