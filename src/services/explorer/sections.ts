import type { McpConnector, SupervisorState } from '../../types';
import { createDefaultSleepTimer } from '../sleepTimer';
import { resolveWorkspaceCustomization } from '../customization/mutators';
import { targetToId, type ExplorerItem, type ExplorerNodeTarget, type ExplorerSection } from './types';

const MCP_CATS: McpConnector['category'][] = [
  'Engineering & DevOps', 'Data & Cloud', 'Workspace & Docs', 'Communication', 'Design & Media', 'Business & Ops',
];

export function buildExplorerSections(state: SupervisorState): ExplorerSection[] {
  const sleep = state.sleepTimer ?? createDefaultSleepTimer();
  const custom = resolveWorkspaceCustomization(state);
  const { labels, enabledModules: mod } = custom;
  const openMail = state.gmailDigest.filter((m) => !m.handled).length;

  const cmdItems: ExplorerItem[] = [
    { id: 'overview', label: labels.commandTitle, target: { kind: 'overview' } },
    ...(mod.commandRail ? [{ id: 'rail', label: 'Daily Command Rail', badge: `${state.timeBlocks.length}`, target: { kind: 'rail' } as ExplorerNodeTarget }] : []),
    ...(mod.focusCockpit ? [{ id: 'focus', label: 'Focus Cockpit', badge: `${custom.focusSprintMinutes}m`, target: { kind: 'focus' } as ExplorerNodeTarget }] : []),
  ];
  const projItems: ExplorerItem[] = [
    ...state.projects.map((p) => ({ id: `project:${p.id}`, label: p.name, badge: `${p.progressPct}%`, target: { kind: 'project', projectId: p.id } as ExplorerNodeTarget })),
    ...(mod.quotas ? [{ id: 'quotas', label: labels.quotasLabel, badge: `${state.weeklyQuotas.length}`, target: { kind: 'quotas' } as ExplorerNodeTarget }] : []),
  ];
  const rhythmItems: ExplorerItem[] = [
    ...(mod.habits ? [{ id: 'habits', label: labels.habitsLabel, badge: `${state.habits.length}`, target: { kind: 'habits' } as ExplorerNodeTarget }] : []),
    ...(mod.sleepTimer ? [{ id: 'sleep', label: 'Sleep Timer', badge: sleep.bedtimeStart, target: { kind: 'sleep' } as ExplorerNodeTarget }] : []),
    ...(mod.scheduler ? [
      { id: 'scheduler', label: 'Daily Scheduler', badge: state.dailySchedule.timeOfDay, target: { kind: 'scheduler' } as ExplorerNodeTarget },
      { id: 'day-blocks', label: 'Manual Day Blocks', badge: `${state.timeBlocks.length}`, target: { kind: 'day-blocks' } as ExplorerNodeTarget },
    ] : []),
    ...(mod.saturdayReview ? [{ id: 'saturday', label: labels.reviewLabel, badge: `${state.saturdayReviews.length}`, target: { kind: 'saturday' } as ExplorerNodeTarget }] : []),
  ];
  const mcpItems: ExplorerItem[] = mod.mcpHub ? [
    { id: 'mcp-permissions', label: 'AI Permissions & Bridge', target: { kind: 'mcp-permissions' } },
    ...MCP_CATS.map((cat) => {
      const list = state.mcpConnectors.filter((c) => c.category === cat);
      return { id: `mcp:${cat}`, label: cat, badge: `${list.filter((c) => c.connected).length}/${list.length}`, target: { kind: 'mcp-category', category: cat } as ExplorerNodeTarget };
    }),
  ] : [];
  const sysItems: ExplorerItem[] = [
    ...(mod.inboxDigest ? [{ id: 'inbox', label: labels.inboxLabel, badge: openMail > 0 ? `${openMail}` : undefined, target: { kind: 'inbox' } as ExplorerNodeTarget }] : []),
    { id: 'customization', label: 'Role Customization Studio', badge: custom.accentPalette, target: { kind: 'customization' } },
    { id: 'journal', label: 'Journal & Search', target: { kind: 'journal' } },
    { id: 'wizard', label: '6-Phase Setup', target: { kind: 'wizard' } },
    { id: 'settings', label: 'Settings & Vault Sync', target: { kind: 'settings' } },
    { id: 'standalone', label: 'Standalone App Builder', target: { kind: 'standalone' } },
  ];

  return [
    { id: 'command', label: 'Command & Focus', countBadge: `${cmdItems.length}`, items: cmdItems },
    { id: 'projects', label: labels.projectsLabel, countBadge: `${projItems.length}`, items: projItems },
    { id: 'rhythm', label: 'Daily Rhythm & Sleep', countBadge: `${rhythmItems.length}`, items: rhythmItems },
    {
      id: 'ai', label: 'AI Engines', countBadge: `${state.aiProviders.length}`,
      items: state.aiProviders.map((p) => ({ id: `ai:${p.id}`, label: p.name, badge: p.isDefault ? 'DEFAULT' : p.vendor, target: { kind: 'ai-provider', providerId: p.id } })),
    },
    { id: 'mcp', label: 'MCP Connectors', countBadge: `${mcpItems.length ? state.mcpConnectors.length : 0}`, items: mcpItems },
    { id: 'system', label: 'Inbox & System', countBadge: `${sysItems.length}`, items: sysItems },
  ];
}

export function getLabelForTarget(target: ExplorerNodeTarget, state: SupervisorState): string {
  const id = targetToId(target);
  for (const section of buildExplorerSections(state)) {
    const match = section.items.find((i) => i.id === id);
    if (match) return match.label;
  }
  return 'Command Overview';
}
