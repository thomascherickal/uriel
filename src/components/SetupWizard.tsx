import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AiProviderId,
  AnchorProject,
  DailyHabit,
  PresetId,
  SupervisorState,
  TimeBlock,
  UserProfile,
  WeeklyQuota,
} from '../types';
import { mergeRolePresets, ROLE_PRESETS, type PresetCategory } from '../data/presets';

const PRESET_CATEGORIES: Array<'All' | PresetCategory> = [
  'All',
  'Creators & Media',
  'Engineering & Security',
  'C-Suite & Leadership',
  'Consulting & Freelance',
  'Academia & Students',
  'General',
];

interface SetupWizardProps {
  state: SupervisorState;
  onApplyWizard: (next: Partial<SupervisorState>) => void;
  onFinish: () => void;
}

const PHASES = [
  '1. Identity & Preset',
  '2. Anchor Deadlines',
  '3. Weekly Quotas',
  '4. Daily Habits & Blocks',
  '5. Apps & 32 MCP Tools',
  '6. AI Engine & Persona',
];

export const SetupWizard: React.FC<SetupWizardProps> = ({
  state,
  onApplyWizard,
  onFinish,
}) => {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>(state.profile);
  const [selectedPresetIds, setSelectedPresetIds] = useState<PresetId[]>(
    state.profile.selectedPresetIds && state.profile.selectedPresetIds.length > 0
      ? state.profile.selectedPresetIds
      : [state.profile.presetId]
  );
  const [projects, setProjects] = useState<AnchorProject[]>(state.projects);
  const [quotas, setQuotas] = useState<WeeklyQuota[]>(state.weeklyQuotas);
  const [habits, setHabits] = useState<DailyHabit[]>(state.habits);
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>(state.timeBlocks);
  const [mcpIds, setMcpIds] = useState<string[]>(
    state.mcpConnectors.filter((c) => c.connected).map((c) => c.id)
  );
  const [defaultAiIds, setDefaultAiIds] = useState<AiProviderId[]>(() => {
    const defaults = state.aiProviders.filter((a) => a.isDefault).map((a) => a.id);
    return defaults.length > 0 ? defaults : ['claude', 'gemini'];
  });
  const [aiPermissions, setAiPermissions] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(state.aiProviders.map((a) => [a.id, a.permissionGranted]))
  );

  // Quick-add draft fields
  const [presetSearch, setPresetSearch] = useState('');
  const [presetCategory, setPresetCategory] = useState<'All' | PresetCategory>('All');
  const [newProjName, setNewProjName] = useState('');

  const filteredPresets = useMemo(() => {
    const q = presetSearch.trim().toLowerCase();
    return ROLE_PRESETS.filter((p) => {
      if (presetCategory !== 'All' && p.category !== presetCategory) return false;
      if (!q) return true;
      return (
        p.label.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.roleTitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [presetSearch, presetCategory]);
  const [newProjDeadline, setNewProjDeadline] = useState('2026-12-31');
  const [newQuotaLabel, setNewQuotaLabel] = useState('');
  const [newQuotaTarget, setNewQuotaTarget] = useState(2);
  const [newHabitLabel, setNewHabitLabel] = useState('');
  const [newHabitTarget, setNewHabitTarget] = useState(60);
  const [newHabitUnit, setNewHabitUnit] = useState('mins');
  const [newHabitBlock, setNewHabitBlock] = useState('');

  const applyPresetSelection = (nextIds: PresetId[]) => {
    setSelectedPresetIds(nextIds);
    const merged = mergeRolePresets(nextIds);
    setProfile((p) => ({
      ...p,
      presetId: nextIds[0] ?? 'custom',
      selectedPresetIds: nextIds,
      roleTitle: merged.roleTitle,
    }));
    setProjects(merged.projects);
    setQuotas(merged.weeklyQuotas);
    setHabits(merged.habits);
    setTimeBlocks(merged.timeBlocks);
  };

  const togglePreset = (presetId: PresetId) => {
    if (presetId === 'custom') {
      applyPresetSelection(['custom']);
      return;
    }
    const withoutCustom = selectedPresetIds.filter((id) => id !== 'custom');
    const exists = withoutCustom.includes(presetId);
    const nextIds = exists
      ? withoutCustom.filter((id) => id !== presetId)
      : [...withoutCustom, presetId];
    applyPresetSelection(nextIds);
  };

  const toggleMcp = (id: string) => {
    setMcpIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleComplete = () => {
    const updatedMcp = state.mcpConnectors.map((c) => ({
      ...c,
      connected: mcpIds.includes(c.id),
      permissionGranted: mcpIds.includes(c.id),
    }));
    const updatedAi = state.aiProviders.map((a) => ({
      ...a,
      isDefault: defaultAiIds.includes(a.id),
      permissionGranted: Boolean(aiPermissions[a.id]) || defaultAiIds.includes(a.id),
    }));

    onApplyWizard({
      profile: {
        ...profile,
        presetId: selectedPresetIds[0] ?? 'custom',
        selectedPresetIds,
        setupCompleted: true,
      },
      projects,
      weeklyQuotas: quotas,
      habits,
      timeBlocks: timeBlocks.length > 0 ? timeBlocks : state.timeBlocks,
      mcpConnectors: updatedMcp,
      aiProviders: updatedAi,
    });
    onFinish();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <div className="eyebrow">Universal Onboarding · Any User Worldwide</div>
            <h2 style={{ fontSize: '1.35rem', marginTop: 2 }}>
              6-Phase Personal Digital Supervisor Setup
            </h2>
          </div>
          <span className="pill pill-brass font-mono">
            Phase {step + 1} / {PHASES.length}
          </span>
        </div>

        {/* Phase stepper */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
            gap: 8,
            marginBottom: 20,
          }}
        >
          {PHASES.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className="btn btn-sm"
              style={{
                justifyContent: 'flex-start',
                background:
                  idx === step
                    ? 'var(--accent-brass)'
                    : idx < step
                    ? 'var(--accent-emerald-soft)'
                    : 'var(--bg-canvas)',
                color:
                  idx === step
                    ? '#0b0f17'
                    : idx < step
                    ? 'var(--accent-emerald)'
                    : 'var(--ink-secondary)',
                borderColor: idx === step ? 'transparent' : 'var(--border-hairline)',
              }}
            >
              {idx < step && <CheckCircle2 size={13} />}
              {label}
            </button>
          ))}
        </div>

        {/* PHASE 1 */}
        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div className="eyebrow">
                  Select One or Multiple Role Presets ({ROLE_PRESETS.length} Templates · Automatically merges projects, quotas, habits &amp; time blocks)
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span className="pill pill-brass font-mono">
                    {selectedPresetIds.length} Selected
                  </span>
                  <span className="pill pill-cobalt font-mono">
                    Showing {filteredPresets.length} / {ROLE_PRESETS.length}
                  </span>
                </div>
              </div>

              {selectedPresetIds.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 6,
                    alignItems: 'center',
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <span className="eyebrow" style={{ marginRight: 4 }}>Active Roles:</span>
                  {selectedPresetIds.map((id) => {
                    const role = ROLE_PRESETS.find((r) => r.id === id);
                    if (!role) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => togglePreset(id)}
                        className="pill pill-brass"
                        style={{ border: 'none', cursor: 'pointer', padding: '4px 9px' }}
                        title="Click to remove role"
                      >
                        {role.label} <X size={12} />
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => applyPresetSelection([])}
                  >
                    Clear All
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1 1 220px' }}>
                  <Search
                    size={14}
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }}
                  />
                  <input
                    className="input"
                    style={{ paddingLeft: 32 }}
                    value={presetSearch}
                    onChange={(e) => setPresetSearch(e.target.value)}
                    placeholder="Search 30 presets (CTO, CAIO, YouTuber, PhD, DevOps, FDE...)"
                  />
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {PRESET_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`btn btn-sm ${presetCategory === cat ? 'btn-primary' : ''}`}
                      onClick={() => setPresetCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid-3" style={{ maxHeight: 320, overflowY: 'auto', paddingRight: 4 }}>
                {filteredPresets.map((preset) => {
                  const isSelected = selectedPresetIds.includes(preset.id);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => togglePreset(preset.id)}
                      style={{
                        textAlign: 'left',
                        padding: 12,
                        borderRadius: 11,
                        cursor: 'pointer',
                        background: isSelected
                          ? 'var(--accent-brass-soft)'
                          : 'var(--bg-canvas)',
                        border: isSelected
                          ? '1px solid var(--accent-brass)'
                          : '1px solid var(--border-hairline)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                          {isSelected && <CheckCircle2 size={14} style={{ color: 'var(--accent-brass)', flexShrink: 0 }} />}
                          <span>{preset.label}</span>
                        </div>
                        <span className="pill" style={{ fontSize: '0.64rem', padding: '1px 6px' }}>
                          {preset.category.split(' ')[0]}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                        {preset.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label>Your Name</label>
                <input
                  className="input"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Role / Mission Title</label>
                <input
                  className="input"
                  value={profile.roleTitle}
                  onChange={(e) => setProfile({ ...profile, roleTitle: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Timezone</label>
                <input
                  className="input font-mono"
                  value={profile.timezone}
                  onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
                />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Day Start</label>
                  <input
                    type="time"
                    className="input font-mono"
                    value={profile.workStart}
                    onChange={(e) => setProfile({ ...profile, workStart: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Day End</label>
                  <input
                    type="time"
                    className="input font-mono"
                    value={profile.workEnd}
                    onChange={(e) => setProfile({ ...profile, workEnd: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="field">
              <label>Your Personal Brief (What are you optimizing for?)</label>
              <textarea
                className="textarea"
                value={profile.briefSummary}
                onChange={(e) => setProfile({ ...profile, briefSummary: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* PHASE 2 */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              Define your anchor projects and hard deadlines. Your Digital Supervisor ranks daily
              milestones by deadline proximity and priority.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {projects.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{p.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                      Due <span className="font-mono">{p.deadline}</span> · {p.milestones.length} milestones
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => setProjects((prev) => prev.filter((x) => x.id !== p.id))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="grid-3" style={{ alignItems: 'end' }}>
              <div className="field">
                <label>Add Anchor Project</label>
                <input
                  className="input"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="e.g., Book Launch / Rust Systems Engine"
                />
              </div>
              <div className="field">
                <label>Hard Deadline</label>
                <input
                  type="date"
                  className="input font-mono"
                  value={newProjDeadline}
                  onChange={(e) => setNewProjDeadline(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!newProjName.trim()) return;
                  setProjects((prev) => [
                    ...prev,
                    {
                      id: `proj-${Date.now()}`,
                      name: newProjName.trim(),
                      category: 'custom',
                      deadline: newProjDeadline,
                      progressPct: 0,
                      currentMetricLabel: 'Newly added in Phase 2',
                      statusNote: 'Set milestones in Goals & Deadlines.',
                      milestones: [
                        {
                          id: `ms-${Date.now()}`,
                          title: `Define first sprint deliverable for ${newProjName.trim()}`,
                          dueDate: newProjDeadline,
                          done: false,
                          priority: 'high',
                        },
                      ],
                    },
                  ]);
                  setNewProjName('');
                }}
              >
                + Add Project
              </button>
            </div>
          </div>
        )}

        {/* PHASE 3 */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              Configure weekly recurring quotas (e.g., 2 apps/week, 2 articles/week) that reset and
              get scored every Saturday.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {quotas.map((q) => (
                <div
                  key={q.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{q.label}</div>
                    <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                      Target: {q.targetPerWeek} {q.unit} / week
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => setQuotas((prev) => prev.filter((x) => x.id !== q.id))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="grid-3" style={{ alignItems: 'end' }}>
              <div className="field">
                <label>Quota Name</label>
                <input
                  className="input"
                  value={newQuotaLabel}
                  onChange={(e) => setNewQuotaLabel(e.target.value)}
                  placeholder="e.g., Weekly Apps Released"
                />
              </div>
              <div className="field">
                <label>Weekly Target</label>
                <input
                  type="number"
                  min={1}
                  className="input font-mono"
                  value={newQuotaTarget}
                  onChange={(e) => setNewQuotaTarget(Number(e.target.value))}
                />
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!newQuotaLabel.trim()) return;
                  setQuotas((prev) => [
                    ...prev,
                    {
                      id: `q-${Date.now()}`,
                      label: newQuotaLabel.trim(),
                      targetPerWeek: newQuotaTarget,
                      completedThisWeek: 0,
                      unit: 'items',
                      items: [],
                    },
                  ]);
                  setNewQuotaLabel('');
                }}
              >
                + Add Quota
              </button>
            </div>
          </div>
        )}

        {/* PHASE 4 */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              Lock in your daily non-negotiables (e.g., 600 skips, 4:00 PM workout block, 2h violin).
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {habits.map((h) => (
                <div
                  key={h.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{h.label}</div>
                    <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                      Target: {h.targetValue} {h.unit}
                      {h.blockedTime ? ` · BLOCKED at ${h.blockedTime}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => setHabits((prev) => prev.filter((x) => x.id !== h.id))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="grid-4" style={{ alignItems: 'end' }}>
              <div className="field">
                <label>Habit Name</label>
                <input
                  className="input"
                  value={newHabitLabel}
                  onChange={(e) => setNewHabitLabel(e.target.value)}
                  placeholder="e.g., Focused Violin"
                />
              </div>
              <div className="field">
                <label>Daily Target</label>
                <input
                  type="number"
                  min={1}
                  className="input font-mono"
                  value={newHabitTarget}
                  onChange={(e) => setNewHabitTarget(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label>Unit / Optional Block Time</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="input"
                    value={newHabitUnit}
                    onChange={(e) => setNewHabitUnit(e.target.value)}
                    placeholder="mins"
                  />
                  <input
                    type="time"
                    className="input font-mono"
                    value={newHabitBlock}
                    onChange={(e) => setNewHabitBlock(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!newHabitLabel.trim()) return;
                  setHabits((prev) => [
                    ...prev,
                    {
                      id: `hab-${Date.now()}`,
                      label: newHabitLabel.trim(),
                      category: 'custom',
                      targetValue: newHabitTarget,
                      currentValue: 0,
                      unit: newHabitUnit || 'units',
                      blockedTime: newHabitBlock || undefined,
                    },
                  ]);
                  setNewHabitLabel('');
                }}
              >
                + Add Habit
              </button>
            </div>
          </div>
        )}

        {/* PHASE 5 */}
        {step === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                Select which of the <strong>{state.mcpConnectors.length} Antigravity MCP tools</strong> you
                grant Digital Supervisor permission to connect and manage via CRUD.
              </p>
              <span className="pill pill-emerald font-mono">{mcpIds.length} Permitted</span>
            </div>
            <div className="grid-4" style={{ maxHeight: 340, overflowY: 'auto', paddingRight: 4 }}>
              {state.mcpConnectors.map((tool) => {
                const active = mcpIds.includes(tool.id);
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => toggleMcp(tool.id)}
                    style={{
                      textAlign: 'left',
                      padding: 10,
                      borderRadius: 10,
                      cursor: 'pointer',
                      background: active ? 'var(--accent-emerald-soft)' : 'var(--bg-canvas)',
                      border: active
                        ? '1px solid var(--accent-emerald)'
                        : '1px solid var(--border-hairline)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.84rem' }}>{tool.name}</strong>
                      <Wrench size={13} style={{ opacity: active ? 1 : 0.4 }} />
                    </div>
                    <div style={{ fontSize: '0.71rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                      {tool.category}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PHASE 6 */}
        {step === 5 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="grid-2">
              <div className="field">
                <label>Default AI Supervisor Engines (Claude &amp; Gemini Pre-Selected · Multi-Select)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {state.aiProviders.map((p) => {
                    const active = defaultAiIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`btn btn-sm ${active ? 'btn-primary' : ''}`}
                        onClick={() =>
                          setDefaultAiIds((prev) => {
                            if (prev.includes(p.id)) {
                              return prev.length > 1 ? prev.filter((id) => id !== p.id) : prev;
                            }
                            return [...prev, p.id];
                          })
                        }
                      >
                        {active && <CheckCircle2 size={13} />}
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="field">
                <label>Coaching Persona</label>
                <select
                  className="select"
                  value={profile.coachingPersona}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      coachingPersona: e.target.value as UserProfile['coachingPersona'],
                    })
                  }
                >
                  <option value="conductor">Conductor — Rhythmic, exacting, protects creative &amp; physical blocks</option>
                  <option value="commander">Commander — Zero-excuse deadline execution</option>
                  <option value="strategist">Strategist — High-leverage prioritization &amp; systems trade-offs</option>
                  <option value="calm-coach">Calm Coach — Sustainable focus and clarity</option>
                </select>
              </div>
            </div>

            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                Explicit AI Tool Access Consent (Grant permission per AI tool)
              </div>
              <div className="grid-3">
                {state.aiProviders.map((ai) => {
                  const granted = Boolean(aiPermissions[ai.id]);
                  return (
                    <label
                      key={ai.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 10,
                        borderRadius: 10,
                        background: granted ? 'var(--accent-cobalt-soft)' : 'var(--bg-canvas)',
                        border: granted
                          ? '1px solid var(--accent-cobalt)'
                          : '1px solid var(--border-hairline)',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={granted}
                        onChange={(e) =>
                          setAiPermissions((prev) => ({ ...prev, [ai.id]: e.target.checked }))
                        }
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Cpu size={13} /> {ai.name}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>
                          {ai.vendor} · {ai.defaultModel}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Navigation footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 22,
            paddingTop: 14,
            borderTop: '1px solid var(--border-hairline)',
          }}
        >
          <button
            type="button"
            className="btn"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft size={15} /> Previous Phase
          </button>

          {step < PHASES.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep((s) => Math.min(PHASES.length - 1, s + 1))}
            >
              Next Phase <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={handleComplete}>
              <Sparkles size={15} /> Generate My Digital Supervisor
            </button>
          )}
        </div>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Layers size={18} style={{ color: 'var(--accent-brass)' }} />
        <span style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
          Every setting generated by this 6-phase setup is immediately encrypted in your local vault
          and can be re-run or customized at any time.
        </span>
      </div>
    </div>
  );
};
