import type { AiProviderConfig, AiProviderId, SupervisorState } from '../../types';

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
        p.milestones.map((m) => `  - [${m.done ? 'x' : ' '}] ${m.title} (Due ${m.dueDate})`).join('\n')
    ),
    '',
    '## 2. Weekly Publishing Quotas',
    ...state.weeklyQuotas.map((q) => `- **${q.label}**: ${q.completedThisWeek} / ${q.targetPerWeek} ${q.unit}`),
    '',
    '## 3. Daily Non-Negotiables',
    ...state.habits.map((h) => `- **${h.label}**: ${h.currentValue} / ${h.targetValue} ${h.unit}`),
    '',
    '## 4. Saturday Pillar Scores',
    ...Object.entries(scores).map(([k, v]) => `- **${k}**: ${v}%`),
    '',
    '## 5. Historical Saturday Reviews',
    ...state.saturdayReviews.map(
      (r) => `### Week of ${r.weekOf}\n- **Wins:** ${r.wins}\n- **Blockers:** ${r.blockers}\n- **Next Week Targets:** ${r.nextWeekTargets}`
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
    { generatedAt, owner: state.profile.email, avgScore, scores, reviews: state.saturdayReviews },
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
    return { ...p, isDefault: nextDefault, permissionGranted: nextDefault ? true : p.permissionGranted };
  });
}
