import type {
  AiProviderConfig,
  AiProviderId,
  AnchorProject,
  DailyHabit,
  FrequencyCadence,
  GmailDigestItem,
  MilestoneItem,
  SaturdayReview,
  ScreenKey,
  SupervisorState,
  TimeBlock,
  WeeklyQuota,
} from '../types';

export const FREQUENCY_OPTIONS: Array<{ value: FrequencyCadence; label: string }> = [
  { value: 'once', label: 'One-Time' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays (Mon–Fri)' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function daysUntilDeadline(dateStr: string, now: Date = new Date()): number {
  const target = new Date(`${dateStr}T23:59:59`);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatTimerDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function toggleMilestoneInState(
  state: SupervisorState,
  projectId: string,
  milestoneId: string
): SupervisorState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      const milestones = p.milestones.map((m) =>
        m.id === milestoneId ? { ...m, done: !m.done } : m
      );
      const doneCount = milestones.filter((m) => m.done).length;
      const progressPct = milestones.length
        ? Math.round((doneCount / milestones.length) * 100)
        : p.progressPct;
      return { ...p, milestones, progressPct };
    }),
  };
}

export function addMilestoneInState(
  state: SupervisorState,
  projectId: string,
  title: string,
  idSuffix: string = String(Date.now())
): SupervisorState {
  const cleanTitle = title.trim();
  if (!cleanTitle) return state;
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            milestones: [
              ...p.milestones,
              {
                id: `ms-${idSuffix}`,
                title: cleanTitle,
                dueDate: p.deadline,
                done: false,
                priority: 'high',
              },
            ],
          }
        : p
    ),
  };
}

export function toggleTimeBlockInState(
  state: SupervisorState,
  blockId: string
): SupervisorState {
  return {
    ...state,
    timeBlocks: state.timeBlocks.map((tb) =>
      tb.id === blockId ? { ...tb, done: !tb.done } : tb
    ),
  };
}

export function incrementQuotaInState(
  state: SupervisorState,
  quotaId: string
): SupervisorState {
  return {
    ...state,
    weeklyQuotas: state.weeklyQuotas.map((item) =>
      item.id === quotaId
        ? { ...item, completedThisWeek: item.completedThisWeek + 1 }
        : item
    ),
  };
}

export function toggleGmailHandledInState(
  state: SupervisorState,
  mailId: string
): SupervisorState {
  return {
    ...state,
    gmailDigest: state.gmailDigest.map((g) =>
      g.id === mailId ? { ...g, handled: !g.handled } : g
    ),
  };
}

export function addGmailDigestItemInState(
  state: SupervisorState,
  input: {
    subject: string;
    from: string;
    actionRequired: string;
    id?: string;
    date?: string;
  }
): SupervisorState {
  const subject = input.subject.trim();
  if (!subject) return state;
  const item: GmailDigestItem = {
    id: input.id ?? `mail-${Date.now()}`,
    from: input.from.trim() || 'Manual Entry',
    subject,
    date: input.date ?? new Date().toLocaleString(),
    priority: 'high',
    pillarTag: 'Priority',
    actionRequired: input.actionRequired.trim() || 'Review & reply.',
    handled: false,
  };
  return {
    ...state,
    gmailDigest: [item, ...state.gmailDigest],
  };
}

export function addSaturdayReviewInState(
  state: SupervisorState,
  review: SaturdayReview
): SupervisorState {
  return {
    ...state,
    saturdayReviews: [review, ...state.saturdayReviews],
  };
}

export function applySliceFromSnapshot(
  current: SupervisorState,
  saved: SupervisorState,
  screenKey: ScreenKey
): SupervisorState {
  switch (screenKey) {
    case 'goals':
      return { ...current, projects: saved.projects, weeklyQuotas: saved.weeklyQuotas };
    case 'habits':
      return { ...current, habits: saved.habits, timeBlocks: saved.timeBlocks };
    case 'inbox':
      return { ...current, gmailDigest: saved.gmailDigest };
    case 'mcp':
      return { ...current, mcpConnectors: saved.mcpConnectors };
    case 'ai':
      return { ...current, aiProviders: saved.aiProviders };
    case 'saturday':
      return { ...current, saturdayReviews: saved.saturdayReviews };
    case 'scheduler':
      return { ...current, dailySchedule: saved.dailySchedule };
    case 'wizard':
    case 'settings':
      return {
        ...current,
        profile: saved.profile,
        paypalConfig: saved.paypalConfig,
        theme: saved.theme,
      };
    default:
      return saved;
  }
}

export function resetSliceToDefaults(
  current: SupervisorState,
  defaults: SupervisorState,
  screenKey: ScreenKey
): SupervisorState {
  switch (screenKey) {
    case 'goals':
      return { ...current, projects: defaults.projects, weeklyQuotas: defaults.weeklyQuotas };
    case 'habits':
      return { ...current, habits: defaults.habits, timeBlocks: defaults.timeBlocks };
    case 'inbox':
      return { ...current, gmailDigest: defaults.gmailDigest };
    case 'mcp':
      return { ...current, mcpConnectors: defaults.mcpConnectors };
    case 'ai':
      return { ...current, aiProviders: defaults.aiProviders };
    case 'saturday':
      return { ...current, saturdayReviews: defaults.saturdayReviews };
    case 'scheduler':
      return { ...current, dailySchedule: defaults.dailySchedule };
    case 'wizard':
    case 'settings':
      return { ...current, profile: defaults.profile, paypalConfig: defaults.paypalConfig };
    default:
      return { ...defaults, theme: current.theme };
  }
}

export function computeCompositeScore(scores: Record<string, number>): number {
  const vals = Object.values(scores);
  if (vals.length === 0) return 0;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function buildProgressReportMarkdown(
  state: SupervisorState,
  scores: Record<string, number>,
  avgScore: number,
  generatedLabel: string = new Date().toLocaleString()
): string {
  const lines = [
    '# Digital Supervisor — Detailed Progress Report',
    `**Owner:** ${state.profile.name} (${state.profile.email})`,
    `**Generated:** ${generatedLabel}`,
    `**Weekly Composite Adherence:** ${avgScore}%`,
    '',
    '## 1. Anchor Projects & Deadlines',
    ...state.projects.map(
      (p) =>
        `- **${p.name}** (Due \`${p.deadline}\`, **${p.progressPct}%**): ${p.currentMetricLabel}\n` +
        p.milestones
          .map((m) => `  - [${m.done ? 'x' : ' '}] ${m.title} (Due ${m.dueDate})`)
          .join('\n')
    ),
    '',
    '## 2. Weekly Publishing Quotas',
    ...state.weeklyQuotas.map(
      (q) => `- **${q.label}**: ${q.completedThisWeek} / ${q.targetPerWeek} ${q.unit}`
    ),
    '',
    '## 3. Daily Non-Negotiables',
    ...state.habits.map(
      (h) => `- **${h.label}**: ${h.currentValue} / ${h.targetValue} ${h.unit}`
    ),
    '',
    '## 4. Saturday Pillar Scores',
    ...Object.entries(scores).map(([k, v]) => `- **${k}**: ${v}%`),
    '',
    '## 5. Historical Saturday Reviews',
    ...state.saturdayReviews.map(
      (r) =>
        `### Week of ${r.weekOf}\n- **Wins:** ${r.wins}\n- **Blockers:** ${r.blockers}\n- **Next Week Targets:** ${r.nextWeekTargets}`
    ),
  ];
  return lines.join('\n');
}

export function buildProgressReportJson(
  state: SupervisorState,
  scores: Record<string, number>,
  avgScore: number,
  generatedAt: string = new Date().toISOString()
): string {
  return JSON.stringify(
    {
      generatedAt,
      owner: state.profile.email,
      avgScore,
      scores,
      reviews: state.saturdayReviews,
    },
    null,
    2
  );
}

export function getDefaultAiSummary(providers: AiProviderConfig[]): string {
  const defaults = providers.filter((p) => p.isDefault).map((p) => p.name);
  return defaults.length > 0 ? defaults.join(' + ') : 'Claude + Gemini';
}

export function toggleDefaultAiProvider(
  providers: AiProviderConfig[],
  targetId: AiProviderId
): AiProviderConfig[] {
  const activeDefaults = providers.filter((p) => p.isDefault);
  return providers.map((p) => {
    if (p.id !== targetId) return p;
    const nextDefault = !p.isDefault;
    if (!nextDefault && activeDefaults.length <= 1) return p;
    return {
      ...p,
      isDefault: nextDefault,
      permissionGranted: nextDefault ? true : p.permissionGranted,
    };
  });
}

export function updateProjectInState(
  state: SupervisorState,
  projectId: string,
  patch: Partial<Pick<AnchorProject, 'name' | 'deadline' | 'frequency' | 'dailyTimeLimitMinutes' | 'targetLimit'>>
): SupervisorState {
  return {
    ...state,
    projects: state.projects.map((p) => (p.id === projectId ? { ...p, ...patch } : p)),
  };
}

export function updateMilestoneInState(
  state: SupervisorState,
  projectId: string,
  milestoneId: string,
  patch: Partial<
    Pick<
      MilestoneItem,
      'title' | 'dueDate' | 'scheduledTime' | 'frequency' | 'timeLimitMinutes' | 'priority'
    >
  >
): SupervisorState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        milestones: p.milestones.map((m) =>
          m.id === milestoneId ? { ...m, ...patch } : m
        ),
      };
    }),
  };
}

export function deleteMilestoneInState(
  state: SupervisorState,
  projectId: string,
  milestoneId: string
): SupervisorState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      const milestones = p.milestones.filter((m) => m.id !== milestoneId);
      const doneCount = milestones.filter((m) => m.done).length;
      const progressPct = milestones.length
        ? Math.round((doneCount / milestones.length) * 100)
        : 0;
      return { ...p, milestones, progressPct };
    }),
  };
}

export function updateQuotaInState(
  state: SupervisorState,
  quotaId: string,
  patch: Partial<
    Pick<WeeklyQuota, 'label' | 'targetPerWeek' | 'maxCap' | 'frequency' | 'scheduledTime' | 'unit'>
  >
): SupervisorState {
  return {
    ...state,
    weeklyQuotas: state.weeklyQuotas.map((q) =>
      q.id === quotaId ? { ...q, ...patch } : q
    ),
  };
}

export function updateHabitInState(
  state: SupervisorState,
  habitId: string,
  patch: Partial<
    Pick<
      DailyHabit,
      'label' | 'targetValue' | 'maxLimit' | 'unit' | 'frequency' | 'segments' | 'blockedTime' | 'durationMinutes'
    >
  >
): SupervisorState {
  return {
    ...state,
    habits: state.habits.map((h) => (h.id === habitId ? { ...h, ...patch } : h)),
  };
}

export function updateTimeBlockInState(
  state: SupervisorState,
  blockId: string,
  patch: Partial<
    Pick<TimeBlock, 'start' | 'end' | 'title' | 'pillar' | 'frequency' | 'maxDurationMinutes' | 'locked'>
  >
): SupervisorState {
  const updated = state.timeBlocks
    .map((tb) => (tb.id === blockId ? { ...tb, ...patch } : tb))
    .sort((a, b) => a.start.localeCompare(b.start));
  return {
    ...state,
    timeBlocks: updated,
  };
}

export function addTimeBlockInState(
  state: SupervisorState,
  block: Omit<TimeBlock, 'id'> & { id?: string }
): SupervisorState {
  const title = block.title.trim();
  if (!title) return state;
  const nextBlock: TimeBlock = {
    ...block,
    id: block.id ?? `tb-${Date.now()}`,
    title,
  };
  return {
    ...state,
    timeBlocks: [...state.timeBlocks, nextBlock].sort((a, b) =>
      a.start.localeCompare(b.start)
    ),
  };
}
