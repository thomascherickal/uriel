import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { AnchorProject, FrequencyCadence } from '../../types';
import { FREQUENCY_OPTIONS } from '../../services/supervisorState';
import { formatLocalDateOffset } from '../../services/autoPopulate';
import { Phase2MilestoneList } from './Phase2MilestoneList';

interface Phase2ProjectsEditorProps {
  projects: AnchorProject[];
  onProjects: (next: AnchorProject[]) => void;
}

const CATEGORIES: AnchorProject['category'][] = ['book', 'engineering', 'career', 'publishing', 'creative', 'custom'];

export const Phase2ProjectsEditor: React.FC<Phase2ProjectsEditorProps> = ({ projects, onProjects }) => {
  const [projName, setProjName] = useState('');
  const [projCat, setProjCat] = useState<AnchorProject['category']>('custom');
  const [projDue, setProjDue] = useState(() => formatLocalDateOffset(30));

  const patchProject = (id: string, patch: Partial<AnchorProject>) =>
    onProjects(projects.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const addProject = () => {
    if (!projName.trim()) return;
    const due = projDue || formatLocalDateOffset(30);
    onProjects([...projects, {
      id: `proj-${Date.now()}`, name: projName.trim(), category: projCat, deadline: due,
      frequency: 'daily', progressPct: 0, currentMetricLabel: 'Active sprint',
      statusNote: 'Configured in setup.',
      milestones: [{ id: `ms-${Date.now()}`, title: `First milestone for ${projName.trim()}`, dueDate: due, done: false, priority: 'high' }],
    }]);
    setProjName('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {projects.map((p) => (
        <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap' }}>
            <div className="field" style={{ flex: '2 1 200px' }}>
              <label>Project Name</label>
              <input className="input" aria-label={`Project name ${p.id}`} value={p.name} onChange={(e) => patchProject(p.id, { name: e.target.value })} />
            </div>
            <div className="field" style={{ flex: '1 1 120px' }}>
              <label>Category</label>
              <select className="select" aria-label={`Project category ${p.id}`} value={p.category} onChange={(e) => patchProject(p.id, { category: e.target.value as AnchorProject['category'] })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field" style={{ flex: '1 1 130px' }}>
              <label>Hard Deadline</label>
              <input type="date" aria-label={`Project deadline ${p.id}`} className="input font-mono" value={p.deadline} onChange={(e) => patchProject(p.id, { deadline: e.target.value })} />
            </div>
            <button type="button" className="btn btn-sm btn-danger" onClick={() => onProjects(projects.filter((x) => x.id !== p.id))}><Trash2 size={13} /> Remove</button>
          </div>
          <div className="grid-4" style={{ gap: 8 }}>
            <div className="field">
              <label>Schedule Frequency</label>
              <select className="select" aria-label={`Project freq ${p.id}`} value={p.frequency ?? 'daily'} onChange={(e) => patchProject(p.id, { frequency: e.target.value as FrequencyCadence })}>
                {FREQUENCY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="field"><label>Daily Limit (mins)</label><input type="number" min={5} aria-label={`Project daily limit ${p.id}`} className="input font-mono" value={p.dailyTimeLimitMinutes ?? ''} onChange={(e) => patchProject(p.id, { dailyTimeLimitMinutes: e.target.value ? Number(e.target.value) : undefined })} /></div>
            <div className="field"><label>Target Limit</label><input type="number" min={1} aria-label={`Project target limit ${p.id}`} className="input font-mono" value={p.targetLimit ?? ''} onChange={(e) => patchProject(p.id, { targetLimit: e.target.value ? Number(e.target.value) : undefined })} /></div>
            <div className="field"><label>Progress %</label><input type="number" min={0} max={100} aria-label={`Project progress ${p.id}`} className="input font-mono" value={p.progressPct} onChange={(e) => patchProject(p.id, { progressPct: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} /></div>
          </div>
          <div className="grid-2" style={{ gap: 8 }}>
            <div className="field"><label>Current Metric</label><input className="input" aria-label={`Project metric ${p.id}`} value={p.currentMetricLabel} onChange={(e) => patchProject(p.id, { currentMetricLabel: e.target.value })} /></div>
            <div className="field"><label>Status Note</label><input className="input" aria-label={`Project note ${p.id}`} value={p.statusNote} onChange={(e) => patchProject(p.id, { statusNote: e.target.value })} /></div>
          </div>
          <Phase2MilestoneList projectId={p.id} defaultDueDate={p.deadline} milestones={p.milestones} onChange={(milestones) => patchProject(p.id, { milestones })} />
        </div>
      ))}
      <div className="grid-4" style={{ alignItems: 'end', gap: 8 }}>
        <div className="field"><label>Add Anchor Project</label><input className="input" value={projName} onChange={(e) => setProjName(e.target.value)} placeholder="Project name..." /></div>
        <div className="field">
          <label>Category</label>
          <select className="select" value={projCat} onChange={(e) => setProjCat(e.target.value as AnchorProject['category'])}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="field"><label>Hard Deadline</label><input type="date" className="input font-mono" value={projDue} onChange={(e) => setProjDue(e.target.value)} /></div>
        <button type="button" className="btn btn-primary" onClick={addProject}><Plus size={14} /> Add Project</button>
      </div>
    </div>
  );
};
