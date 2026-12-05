import React, { useMemo, useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import type { GmailDigestItem } from '../../types';

interface InboxViewProps {
  email: string;
  items: GmailDigestItem[];
  title?: string;
  priorityKeywords?: string[];
  onToggleHandled: (id: string) => void;
  onAdd: (input: { subject: string; from: string; actionRequired: string }) => void;
}

const PRIORITY_RANK: Record<GmailDigestItem['priority'], number> = { urgent: 0, high: 1, normal: 2 };
const EMPTY_KEYWORDS: string[] = [];

export const InboxView: React.FC<InboxViewProps> = ({ email, items, title, priorityKeywords = EMPTY_KEYWORDS, onToggleHandled, onAdd }) => {
  const [subject, setSubject] = useState('');
  const [from, setFrom] = useState('');
  const [action, setAction] = useState('');
  const [filter, setFilter] = useState<'all' | GmailDigestItem['priority']>('all');

  const sorted = useMemo(() => {
    const list = filter === 'all' ? items : items.filter((m) => m.priority === filter);
    return [...list].sort((a, b) => Number(a.handled) - Number(b.handled) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
  }, [items, filter]);

  const counts = {
    urgent: items.filter((m) => m.priority === 'urgent').length,
    high: items.filter((m) => m.priority === 'high').length,
    normal: items.filter((m) => m.priority === 'normal').length,
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <div><div className="eyebrow">Connected Account: {email}</div><h2 style={{ fontSize: '1.25rem', marginTop: 2 }}>{title ?? 'Daily Email Digest by Priority'} ({items.length})</h2></div>
        <span className="pill pill-cobalt font-mono">{items.filter((m) => !m.handled).length} Actionable</span>
      </div>
      {priorityKeywords.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="eyebrow">Role Priority Signals:</span>
          {priorityKeywords.map((kw) => <span key={kw} className="pill pill-brass font-mono">{kw}</span>)}
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button type="button" className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : ''}`} onClick={() => setFilter('all')}>All ({items.length})</button>
        <button type="button" className={`btn btn-sm ${filter === 'urgent' ? 'btn-primary' : ''}`} onClick={() => setFilter('urgent')}>Urgent ({counts.urgent})</button>
        <button type="button" className={`btn btn-sm ${filter === 'high' ? 'btn-primary' : ''}`} onClick={() => setFilter('high')}>High ({counts.high})</button>
        <button type="button" className={`btn btn-sm ${filter === 'normal' ? 'btn-primary' : ''}`} onClick={() => setFilter('normal')}>Normal ({counts.normal})</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {sorted.map((mail) => (
          <div key={mail.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, opacity: mail.handled ? 0.55 : 1 }}>
            <div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className={`pill ${mail.priority === 'urgent' ? 'pill-crimson' : mail.priority === 'high' ? 'pill-brass' : 'pill-cobalt'}`}>{mail.priority.toUpperCase()}</span>
                <strong>{mail.subject}</strong>
                <span className="pill">{mail.pillarTag}</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: 2 }}>{mail.from} · <span className="font-mono">{mail.date}</span></div>
              <div style={{ fontSize: '0.82rem', marginTop: 4 }}>{mail.actionRequired}</div>
            </div>
            <button type="button" className={`btn btn-sm ${mail.handled ? '' : 'btn-primary'}`} onClick={() => onToggleHandled(mail.id)}>
              <CheckCircle2 size={14} /> {mail.handled ? 'Reopen' : 'Handled'}
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (!subject.trim()) return; onAdd({ subject, from, actionRequired: action }); setSubject(''); setFrom(''); setAction(''); }} className="grid-4" style={{ alignItems: 'end' }}>
        <div className="field"><label>Subject</label><input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Important email..." /></div>
        <div className="field"><label>Sender</label><input className="input" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="sender@domain.com" /></div>
        <div className="field"><label>Action Needed</label><input className="input" value={action} onChange={(e) => setAction(e.target.value)} placeholder="Next step..." /></div>
        <button type="submit" className="btn btn-primary"><Plus size={14} /> Add</button>
      </form>
    </div>
  );
};
