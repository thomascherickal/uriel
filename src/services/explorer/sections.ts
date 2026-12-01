import type { McpConnector, SupervisorState } from '../../types';
import { createDefaultSleepTimer } from '../sleepTimer';
import { targetToId, type ExplorerNodeTarget, type ExplorerSection } from './types';

const MCP_CATS: McpConnector['category'][] = [
  'Engineering & DevOps', 'Data & Cloud', 'Workspace & Docs', 'Communication', 'Design & Media', 'Business & Ops',
];

export function buildExplorerSections(state: SupervisorState): ExplorerSection[] {
  const sleep = state.sleepTimer ?? createDefaultSleepTimer();
  const openMail = state.gmailDigest.filter((m) => !m.handled).length;
  return [
    {
      id: 'command', label: 'Command & Focus', countBadge: '3',
      items: [
        { id: 'overview', label: 'Command Overview', target: { kind: 'overview' } },
        { id: 'rail', label: 'Daily Command Rail', badge: `${state.timeBlocks.length}`, target: { kind: 'rail' } },
        { id: 'focus', label: 'Focus Cockpit', target: { kind: 'focus' } },
      ],
    },
    {
      id: 'projects', label: 'Anchor Projects', countBadge: `${state.projects.length + 1}`,
      items: [
        ...state.projects.map((p) => ({
          id: `project:${p.id}`, label: p.name, badge: `${p.progressPct}%`,
          target: { kind: 'project', projectId: p.id } as ExplorerNodeTarget,
        })),
        { id: 'quotas', label: 'Weekly Publishing Quotas', badge: `${state.weeklyQuotas.length}`, target: { kind: 'quotas' } },
      ],
    },
    {
      id: 'rhythm', label: 'Daily Rhythm & Sleep', countBadge: '5',
      items: [
        { id: 'habits', label: 'Fitness & Violin', badge: `${state.habits.length}`, target: { kind: 'habits' } },
        { id: 'sleep', label: 'Sleep Timer', badge: sleep.bedtimeStart, target: { kind: 'sleep' } },
        { id: 'scheduler', label: 'Daily Scheduler', badge: state.dailySchedule.timeOfDay, target: { kind: 'scheduler' } },
        { id: 'day-blocks', label: 'Manual Day Blocks', badge: `${state.timeBlocks.length}`, target: { kind: 'day-blocks' } },
        { id: 'saturday', label: 'Saturday Review', badge: `${state.saturdayReviews.length}`, target: { kind: 'saturday' } },
      ],
    },
    {
      id: 'ai', label: 'AI Engines', countBadge: `${state.aiProviders.length}`,
      items: state.aiProviders.map((p) => ({
        id: `ai:${p.id}`, label: p.name, badge: p.isDefault ? 'DEFAULT' : p.vendor,
        target: { kind: 'ai-provider', providerId: p.id },
      })),
    },
    {
      id: 'mcp', label: 'MCP Connectors', countBadge: `${state.mcpConnectors.length}`,
      items: [
        { id: 'mcp-permissions', label: 'AI Permissions & Bridge', target: { kind: 'mcp-permissions' } },
        ...MCP_CATS.map((cat) => {
          const list = state.mcpConnectors.filter((c) => c.category === cat);
          return {
            id: `mcp:${cat}`, label: cat, badge: `${list.filter((c) => c.connected).length}/${list.length}`,
            target: { kind: 'mcp-category', category: cat } as ExplorerNodeTarget,
          };
        }),
      ],
    },
    {
      id: 'system', label: 'Inbox & System', countBadge: '4',
      items: [
        { id: 'inbox', label: 'Gmail Digest', badge: openMail > 0 ? `${openMail}` : undefined, target: { kind: 'inbox' } },
        { id: 'wizard', label: '6-Phase Setup', target: { kind: 'wizard' } },
        { id: 'settings', label: 'Settings & Vault Sync', target: { kind: 'settings' } },
        { id: 'standalone', label: 'Standalone App Builder', target: { kind: 'standalone' } },
      ],
    },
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
