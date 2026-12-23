import { firstName } from '../../services/firstName';
import { localTimeIn } from '../../services/timezones';
import type { SupervisorState } from '../../types';
import type { AssistantMessage } from '../../types/chat';
import { ANSWER_RULES, formatHistory } from './chatPrompt';
import { resolveWorkspaceCustomization } from '../../services/customization/mutators';

export function buildContextPrompt(state: SupervisorState, userPrompt: string, history: AssistantMessage[] = []): string {
  const custom = resolveWorkspaceCustomization(state);
  const projectsText = state.projects
    .map(
      (p) =>
        `- ${p.name} (Due ${p.deadline}, ${p.progressPct}%): ${p.currentMetricLabel}. Next open milestones: ${p.milestones
          .filter((m) => !m.done)
          .slice(0, 3)
          .map((m) => `${m.title} [${m.dueDate}]`)
          .join('; ')}`
    )
    .join('\n');

  const quotasText = state.weeklyQuotas
    .map((q) => `- ${q.label}: ${q.completedThisWeek}/${q.targetPerWeek} ${q.unit}`)
    .join('\n');

  const habitsText = state.habits
    .map(
      (h) =>
        `- ${h.label}: ${h.currentValue}/${h.targetValue} ${h.unit}${
          h.blockedTime ? ` (BLOCKED ${h.blockedTime})` : ''
        }`
    )
    .join('\n');

  const inboxText = state.gmailDigest
    .filter((m) => !m.handled)
    .slice(0, 5)
    .map((m) => `- [${m.priority.toUpperCase()}] ${m.subject} (${m.from}) -> ${m.actionRequired}`)
    .join('\n');

  return `You are ${state.profile.name}'s Digital Assistant (address them as ${firstName(state.profile) || 'the user'}; Persona: ${state.profile.coachingPersona}).
Role: ${state.profile.roleTitle}
Directive: ${custom.aiSystemDirective}
Working Hours: ${state.profile.workStart}–${state.profile.workEnd} (${state.profile.timezone})
Now: ${new Date().toISOString().slice(0, 10)}, ${localTimeIn(state.profile.timezone) || 'time unknown'} in their timezone
Focus Sprint: ${custom.focusSprintMinutes}m (${custom.breakMinutes}m break) · Priority Keywords: ${custom.inboxPriorityKeywords.join(', ')}

ANCHOR PROJECTS & DEADLINES:
${projectsText || 'None yet'}

WEEKLY QUOTAS:
${quotasText || 'None yet'}

DAILY NON-NEGOTIABLES:
${habitsText || 'None yet'}

UNHANDLED IMPORTANT GMAIL:
${inboxText || 'Inbox clear'}

${formatHistory(history)}USER REQUEST:
${userPrompt}

${ANSWER_RULES}`;
}

export function buildOfflineBriefing(state: SupervisorState, userPrompt: string): string {
  const openMilestones = state.projects
    .flatMap((p) =>
      p.milestones
        .filter((m) => !m.done)
        .map((m) => ({ project: p.name, deadline: p.deadline, ...m }))
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const top3 = openMilestones.slice(0, 3);
  const urgentMail = state.gmailDigest.filter((g) => !g.handled && g.priority === 'urgent');
  const habitsPending = state.habits.filter((h) => h.currentValue < h.targetValue);

  return [
    `### Executive Briefing for ${state.profile.name}`,
    `> *Prompt:* "${userPrompt}"`,
    '',
    '#### 1. Top 3 Non-Negotiable Milestones Right Now',
    ...(top3.length > 0
      ? top3.map((m, i) => `${i + 1}. **${m.title}** — *${m.project}* (Due \`${m.dueDate}\`, Priority: **${m.priority.toUpperCase()}**)`)
      : ['1. Add your first anchor project in **Goals & Deadlines** to unlock automated milestone ranking.']),
    '',
    '#### 2. Protected Habits & Daily Rhythm',
    ...(habitsPending.length > 0
      ? habitsPending.map((h) => `- **${h.label}**: \`${h.currentValue}/${h.targetValue} ${h.unit}\`${h.blockedTime ? ` — **LOCKED at ${h.blockedTime}**` : ''}`)
      : ['- All daily habits completed!']),
    '',
    '#### 3. Important Gmail Action Items',
    ...(urgentMail.length > 0
      ? urgentMail.map((m) => `- **${m.subject}** (${m.pillarTag}): ${m.actionRequired}`)
      : ['- No urgent unhandled emails in your digest.']),
    '',
    '*Tip: Connect an AI provider or local LLM in the AI Hub (defaults to none until enabled) to run live reasoning.*',
  ].join('\n');
}
