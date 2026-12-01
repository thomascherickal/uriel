import type { AiProviderConfig, SupervisorState } from '../types';

export interface SupervisorBriefingResult {
  providerName: string;
  mode: 'live-api' | 'local-engine';
  generatedAt: string;
  summary: string;
}

function buildContextPrompt(state: SupervisorState, userPrompt: string): string {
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

  return `You are ${state.profile.name}'s Digital Supervisor (Persona: ${state.profile.coachingPersona}).
Role: ${state.profile.roleTitle}
Working Hours: ${state.profile.workStart}–${state.profile.workEnd} (${state.profile.timezone})

ANCHOR PROJECTS & DEADLINES:
${projectsText || 'None yet'}

WEEKLY QUOTAS:
${quotasText || 'None yet'}

DAILY NON-NEGOTIABLES:
${habitsText || 'None yet'}

UNHANDLED IMPORTANT GMAIL:
${inboxText || 'Inbox clear'}

USER REQUEST:
${userPrompt}

Respond concisely in Markdown with:
1. Top 3 Non-Negotiable Milestones Today
2. Deadline Risk Radar
3. Concrete Next 90-Minute Action`;
}

function buildOfflineBriefing(state: SupervisorState, userPrompt: string): string {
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
      ? top3.map(
          (m, i) =>
            `${i + 1}. **${m.title}** — *${m.project}* (Due \`${m.dueDate}\`, Priority: **${m.priority.toUpperCase()}**)`
        )
      : ['1. Add your first anchor project in **Goals & Deadlines** to unlock automated milestone ranking.']),
    '',
    '#### 2. Protected Habits & Daily Rhythm',
    ...(habitsPending.length > 0
      ? habitsPending.map(
          (h) =>
            `- **${h.label}**: \`${h.currentValue}/${h.targetValue} ${h.unit}\`${
              h.blockedTime ? ` — **LOCKED at ${h.blockedTime}**` : ''
            }`
        )
      : ['- All daily habits completed!']),
    '',
    '#### 3. Important Gmail Action Items',
    ...(urgentMail.length > 0
      ? urgentMail.map((m) => `- **${m.subject}** (${m.pillarTag}): ${m.actionRequired}`)
      : ['- No urgent unhandled emails in your digest.']),
    '',
    '*Tip: Add your API key in the AI Hub (Claude is pre-selected as default) to run live LLM reasoning with this exact encrypted context.*',
  ].join('\n');
}

export async function runSupervisorBriefing(
  provider: AiProviderConfig,
  state: SupervisorState,
  userPrompt: string
): Promise<SupervisorBriefingResult> {
  if (!provider.permissionGranted) {
    throw new Error(
      `Permission not granted for ${provider.name}. Enable permission consent in AI Hub first.`
    );
  }

  const prompt = buildContextPrompt(state, userPrompt);

  if (!provider.apiKey.trim() && provider.id !== 'ollama') {
    return {
      providerName: `${provider.name} (Offline Supervisor Engine)`,
      mode: 'local-engine',
      generatedAt: new Date().toISOString(),
      summary: buildOfflineBriefing(state, userPrompt),
    };
  }

  if (provider.id === 'claude') {
    const res = await fetch(provider.endpointUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': provider.apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: provider.defaultModel,
        max_tokens: 900,
        system: provider.customSystemDirective,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) {
      throw new Error(`Claude API returned HTTP ${res.status}`);
    }
    const data = (await res.json()) as { content?: Array<{ text?: string }> };
    const text = data.content?.map((c) => c.text ?? '').join('\n') || 'No response text.';
    return {
      providerName: `Claude (${provider.defaultModel})`,
      mode: 'live-api',
      generatedAt: new Date().toISOString(),
      summary: text,
    };
  }

  if (provider.id === 'gemini') {
    const url = `${provider.endpointUrl}/${encodeURIComponent(
      provider.defaultModel
    )}:generateContent?key=${encodeURIComponent(provider.apiKey.trim())}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: provider.customSystemDirective }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini API returned HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('\n') ||
      'No response text.';
    return {
      providerName: `Gemini (${provider.defaultModel})`,
      mode: 'live-api',
      generatedAt: new Date().toISOString(),
      summary: text,
    };
  }

  if (provider.id === 'ollama') {
    const res = await fetch(provider.endpointUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: provider.defaultModel,
        stream: false,
        messages: [
          { role: 'system', content: provider.customSystemDirective },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!res.ok) {
      throw new Error(`Ollama endpoint returned HTTP ${res.status}`);
    }
    const data = (await res.json()) as { message?: { content?: string } };
    return {
      providerName: `Ollama (${provider.defaultModel})`,
      mode: 'live-api',
      generatedAt: new Date().toISOString(),
      summary: data.message?.content || 'No response text.',
    };
  }

  // OpenAI-compatible (ChatGPT, Grok, Perplexity, Mistral)
  const res = await fetch(provider.endpointUrl, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${provider.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: provider.defaultModel,
      messages: [
        { role: 'system', content: provider.customSystemDirective },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`${provider.name} API returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    providerName: `${provider.name} (${provider.defaultModel})`,
    mode: 'live-api',
    generatedAt: new Date().toISOString(),
    summary: data.choices?.[0]?.message?.content || 'No response text.',
  };
}
