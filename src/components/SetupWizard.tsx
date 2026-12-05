import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import type { AiProviderId, PresetId, SupervisorState } from '../types';
import { applyPresetCustomization, mergeRolePresets } from '../data/presets';
import { createDefaultDailySchedule } from '../services/scheduler';
import { createDefaultSleepTimer } from '../services/sleepTimer';
import { detectSystemTimezone } from '../services/autoPopulate';
import { PhaseIdentity } from './wizard/PhaseIdentity';
import { PhaseGoalsQuotasHabits } from './wizard/PhaseGoalsQuotasHabits';
import { PhaseMcpAndAi } from './wizard/PhaseMcpAndAi';

interface SetupWizardProps {
  state: SupervisorState;
  onApplyWizard: (next: Partial<SupervisorState>) => void;
  onFinish: () => void;
}

const PHASES = ['1. Identity & Preset', '2. Anchor Deadlines', '3. Weekly Quotas', '4. Habits & Schedules', '5. 32 MCP Tools', '6. AI & Persona'];

export const SetupWizard: React.FC<SetupWizardProps> = ({ state, onApplyWizard, onFinish }) => {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState(() => ({ ...state.profile, timezone: state.profile.timezone || detectSystemTimezone() }));
  const [selectedPresetIds, setSelectedPresetIds] = useState<PresetId[]>(state.profile.selectedPresetIds?.length ? state.profile.selectedPresetIds : [state.profile.presetId]);
  const [projects, setProjects] = useState(state.projects);
  const [quotas, setQuotas] = useState(state.weeklyQuotas);
  const [habits, setHabits] = useState(state.habits);
  const [timeBlocks, setTimeBlocks] = useState(state.timeBlocks);
  const [dailySchedule, setDailySchedule] = useState(() => state.dailySchedule ?? createDefaultDailySchedule());
  const [sleepTimer, setSleepTimer] = useState(() => state.sleepTimer ?? createDefaultSleepTimer());
  const [mcpIds, setMcpIds] = useState<string[]>(state.mcpConnectors.filter((c) => c.connected).map((c) => c.id));
  const [defaultAiIds, setDefaultAiIds] = useState<AiProviderId[]>(() => state.aiProviders.filter((a) => a.isDefault).map((a) => a.id));
  const [aiPermissions, setAiPermissions] = useState<Record<string, boolean>>(() => Object.fromEntries(state.aiProviders.map((a) => [a.id, a.permissionGranted])));

  const applySelection = (nextIds: PresetId[]) => {
    setSelectedPresetIds(nextIds);
    const customized = applyPresetCustomization(state, nextIds);
    const merged = mergeRolePresets(nextIds);
    setProfile((p) => ({ ...customized.profile, name: p.name, email: p.email, timezone: p.timezone || detectSystemTimezone() }));
    setProjects(merged.projects); setQuotas(merged.weeklyQuotas); setHabits(merged.habits); setTimeBlocks(merged.timeBlocks);
    setDailySchedule(customized.dailySchedule);
    if (customized.sleepTimer) setSleepTimer(customized.sleepTimer);
    setDefaultAiIds(customized.aiProviders.filter((a) => a.isDefault).map((a) => a.id));
    setMcpIds(customized.mcpConnectors.filter((c) => c.connected).map((c) => c.id));
  };
  const togglePreset = (id: PresetId) => {
    if (id === 'custom') { applySelection(['custom']); return; }
    const base = selectedPresetIds.filter((x) => x !== 'custom');
    applySelection(base.includes(id) ? base.filter((x) => x !== id) : [...base, id]);
  };
  const handleComplete = () => {
    const base = applyPresetCustomization(state, selectedPresetIds);
    onApplyWizard({
      theme: base.theme, dailySchedule, sleepTimer, customization: base.customization,
      profile: { ...profile, timezone: profile.timezone || detectSystemTimezone(), presetId: selectedPresetIds[0] ?? 'custom', selectedPresetIds, setupCompleted: true },
      projects, weeklyQuotas: quotas, habits, timeBlocks,
      mcpConnectors: state.mcpConnectors.map((c) => ({ ...c, connected: mcpIds.includes(c.id), permissionGranted: mcpIds.includes(c.id) })),
      aiProviders: state.aiProviders.map((a) => ({ ...a, isDefault: defaultAiIds.includes(a.id), permissionGranted: Boolean(aiPermissions[a.id]) || defaultAiIds.includes(a.id) })),
    });
    onFinish();
  };
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <div><div className="eyebrow">Universal Onboarding</div><h2 style={{ fontSize: '1.3rem' }}>6-Phase Personal Uriel Setup</h2></div>
        <span className="pill pill-brass font-mono">Phase {step + 1} / {PHASES.length}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 6 }}>
        {PHASES.map((label, idx) => (
          <button key={label} type="button" onClick={() => setStep(idx)} className="btn btn-sm" style={{ justifyContent: 'flex-start', background: idx === step ? 'var(--accent-brass)' : idx < step ? 'var(--accent-emerald-soft)' : 'var(--bg-canvas)', color: idx === step ? '#0b0f17' : idx < step ? 'var(--accent-emerald)' : 'var(--ink-secondary)' }}>
            {idx < step && <CheckCircle2 size={12} />} {label}
          </button>
        ))}
      </div>
      {step === 0 && <PhaseIdentity profile={profile} selectedPresetIds={selectedPresetIds} onTogglePreset={togglePreset} onClearPresets={() => applySelection([])} onChangeProfile={setProfile} />}
      {(step === 1 || step === 2 || step === 3) && (
        <PhaseGoalsQuotasHabits step={step} projects={projects} quotas={quotas} habits={habits} timeBlocks={timeBlocks} workStart={profile.workStart} dailySchedule={dailySchedule} sleepTimer={sleepTimer} onProjects={setProjects} onQuotas={setQuotas} onHabits={setHabits} onTimeBlocks={setTimeBlocks} onDailySchedule={setDailySchedule} onSleepTimer={setSleepTimer} />
      )}
      {(step === 4 || step === 5) && (
        <PhaseMcpAndAi step={step} connectors={state.mcpConnectors} mcpIds={mcpIds} onToggleMcp={(id) => setMcpIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))} aiProviders={state.aiProviders} defaultAiIds={defaultAiIds} aiPermissions={aiPermissions} profile={profile} onToggleDefaultAi={(id) => setDefaultAiIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))} onToggleAiPerm={(id, val) => setAiPermissions((prev) => ({ ...prev, [id]: val }))} onChangePersona={(coachingPersona) => setProfile({ ...profile, coachingPersona })} />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid var(--border-hairline)' }}>
        <button type="button" className="btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}><ArrowLeft size={15} /> Previous</button>
        {step < PHASES.length - 1
          ? <button type="button" className="btn btn-primary" onClick={() => setStep((s) => s + 1)}>Next Phase <ArrowRight size={15} /></button>
          : <button type="button" className="btn btn-primary" onClick={handleComplete}><Sparkles size={15} /> Generate My Uriel</button>}
      </div>
    </div>
  );
};
