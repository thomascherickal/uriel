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
