import React from 'react';
import { AlarmClock, BedDouble, Mail, Repeat, Target } from 'lucide-react';
import type { ScreenKey, SupervisorState } from '../../types';
import { createDefaultSleepTimer, isWithinSleepWindow } from '../../services/sleepTimer';
import { TreeNodeCard } from '../common/TreeNodeCard';
import { ProjectTreeCard } from './ProjectTreeCard';
import { GreetingCard } from './GreetingCard';

interface CommandDashboardProps {
  state: SupervisorState;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
  onIncrementQuota: (quotaId: string) => void;
  onNavigate: (screen: ScreenKey) => void;
}

export const CommandDashboard: React.FC<CommandDashboardProps> = ({
  state, onToggleMilestone, onIncrementQuota, onNavigate,
}) => {
  const sleepCfg = state.sleepTimer ?? createDefaultSleepTimer();
  const inSleep = isWithinSleepWindow(sleepCfg);
  const unhandledMail = state.gmailDigest.filter((m) => !m.handled).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <GreetingCard profile={state.profile} />
      <TreeNodeCard level={1} defaultOpen={true} icon={<Target size={16} />} title="Anchor Projects & Deadlines" subtitle={`${state.projects.length} active pillars — expand any project for milestones & telemetry`} badge={`${state.projects.length} Pillars`} badgeTone="brass" actions={<button type="button" className="btn btn-sm" onClick={() => onNavigate('goals')}>Open Goals</button>}>
        {state.projects.map((proj, idx) => (
          <ProjectTreeCard key={proj.id} proj={proj} defaultOpen={idx === 0} onToggleMilestone={(msId) => onToggleMilestone(proj.id, msId)} />
        ))}
      </TreeNodeCard>

      {state.profile.customWidgets.showWeeklyQuotas && (
        <TreeNodeCard level={1} icon={<Repeat size={16} />} title="Weekly Publishing Quotas" subtitle="Track weekly output targets, caps, and cadence" badge={`${state.weeklyQuotas.reduce((s, q) => s + q.completedThisWeek, 0)} shipped`} badgeTone="emerald" actions={<button type="button" className="btn btn-sm" onClick={() => onNavigate('goals')}>Edit Quotas</button>}>
          {state.weeklyQuotas.map((q) => (
            <TreeNodeCard key={q.id} level={2} title={q.label} subtitle={`${q.completedThisWeek} / ${q.targetPerWeek} ${q.unit} · ${q.frequency ?? 'weekly'}`} badge={`${q.completedThisWeek}/${q.targetPerWeek}`} badgeTone={q.completedThisWeek >= q.targetPerWeek ? 'emerald' : 'brass'} actions={<button type="button" className="btn btn-sm btn-primary" onClick={() => onIncrementQuota(q.id)}>+1 Shipped</button>}>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                <span>Scheduled: <strong className="font-mono">{q.scheduledTime ?? 'Flexible'}</strong></span>
                <span>Weekly Cap: <strong className="font-mono">{q.maxCap ?? q.targetPerWeek}</strong></span>
                <span>Unit: <strong>{q.unit}</strong></span>
              </div>
            </TreeNodeCard>
          ))}
        </TreeNodeCard>
      )}

      <TreeNodeCard level={1} icon={<AlarmClock size={16} />} title="Manual Daily Rhythm & Sleep Guard" subtitle={`Check-In ${state.dailySchedule.timeOfDay} · Daily Review ${state.dailySchedule.reviewTimeOfDay ?? '16:00'} · Sleep ${sleepCfg.bedtimeStart}–${sleepCfg.bedtimeEnd}`} badge={inSleep ? 'Wind-Down Active' : 'Active Day'} badgeTone={inSleep ? 'brass' : 'cobalt'}>
        <TreeNodeCard level={2} icon={<AlarmClock size={14} />} title="Manual Check-In & Review Schedule" subtitle={`10:00 AM Check-In (${state.dailySchedule.timeOfDay}) · 4:00 PM Review (${state.dailySchedule.reviewTimeOfDay ?? '16:00'})`} actions={<button type="button" className="btn btn-sm" onClick={() => onNavigate('scheduler')}>Adjust Times</button>}>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>Manual local schedule — no Google Calendar dependency. {state.timeBlocks.length} daily blocks configured.</div>
        </TreeNodeCard>
        <TreeNodeCard level={2} icon={<BedDouble size={14} />} title="Sleep Timer Window" subtitle={`${sleepCfg.bedtimeStart} → ${sleepCfg.bedtimeEnd} · Gentle reminder every ${sleepCfg.reminderIntervalMinutes}m`} badge={sleepCfg.enabled ? 'On' : 'Off'} badgeTone={sleepCfg.enabled ? 'emerald' : 'neutral'} actions={<button type="button" className="btn btn-sm" onClick={() => onNavigate('sleep')}>Customize Sleep</button>}>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>{sleepCfg.customMessage}</div>
        </TreeNodeCard>
      </TreeNodeCard>

      {state.profile.customWidgets.showGmailDigest && (
        <TreeNodeCard level={1} icon={<Mail size={16} />} title="Important Gmail Digest" subtitle={`${unhandledMail} unhandled priority messages`} badge={`${unhandledMail} Open`} badgeTone={unhandledMail > 0 ? 'crimson' : 'emerald'} actions={<button type="button" className="btn btn-sm" onClick={() => onNavigate('inbox')}>Open Inbox</button>}>
          {state.gmailDigest.slice(0, 4).map((mail) => (
            <TreeNodeCard key={mail.id} level={2} title={mail.subject} subtitle={`${mail.from} · ${mail.date}`} badge={mail.pillarTag} badgeTone={mail.priority === 'urgent' ? 'crimson' : 'cobalt'}>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}><strong>Action:</strong> {mail.actionRequired}</div>
            </TreeNodeCard>
          ))}
        </TreeNodeCard>
      )}
    </div>
  );
};
