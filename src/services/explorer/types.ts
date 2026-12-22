import type { AiProviderId, McpConnector, ScreenKey, SupervisorState } from '../../types';

export type ExplorerNodeTarget =
  | { kind: 'overview' }
  | { kind: 'rail' }
  | { kind: 'focus' }
  | { kind: 'journal' }
  | { kind: 'project'; projectId: string }
  | { kind: 'quotas' }
  | { kind: 'habits' }
  | { kind: 'sleep' }
  | { kind: 'scheduler' }
  | { kind: 'day-blocks' }
  | { kind: 'saturday' }
  | { kind: 'ai-provider'; providerId: AiProviderId }
  | { kind: 'mcp-permissions' }
  | { kind: 'mcp-category'; category: McpConnector['category'] }
  | { kind: 'inbox' }
  | { kind: 'wizard' }
  | { kind: 'customization' }
  | { kind: 'settings' }
  | { kind: 'standalone' };

export interface ExplorerItem {
  id: string;
  label: string;
  badge?: string;
  target: ExplorerNodeTarget;
}

export interface ExplorerSection {
  id: string;
  label: string;
  countBadge: string;
  items: ExplorerItem[];
}

export function targetToId(target: ExplorerNodeTarget): string {
  if (target.kind === 'project') return `project:${target.projectId}`;
  if (target.kind === 'ai-provider') return `ai:${target.providerId}`;
  if (target.kind === 'mcp-category') return `mcp:${target.category}`;
  return target.kind;
}

export function getSliceKeyForTarget(target: ExplorerNodeTarget): ScreenKey {
  switch (target.kind) {
    case 'focus': return 'focus';
    case 'project':
    case 'quotas': return 'goals';
    case 'habits': return 'habits';
    case 'sleep': return 'sleep';
    case 'scheduler':
    case 'day-blocks': return 'scheduler';
    case 'saturday': return 'saturday';
    case 'ai-provider': return 'ai';
    case 'mcp-permissions':
    case 'mcp-category': return 'mcp';
    case 'inbox': return 'inbox';
    case 'wizard': return 'wizard';
    case 'customization':
    case 'settings':
    case 'standalone': return 'settings';
    default: return 'command';
  }
}

export function resolveTargetForScreen(screen: ScreenKey, state: SupervisorState): ExplorerNodeTarget {
  switch (screen) {
    case 'focus': return { kind: 'focus' };
    case 'goals': return state.projects[0] ? { kind: 'project', projectId: state.projects[0].id } : { kind: 'quotas' };
    case 'habits': return { kind: 'habits' };
    case 'sleep': return { kind: 'sleep' };
    case 'scheduler': return { kind: 'scheduler' };
    case 'saturday': return { kind: 'saturday' };
    case 'ai': return { kind: 'ai-provider', providerId: state.aiProviders[0]?.id ?? 'claude' };
    case 'mcp': return { kind: 'mcp-category', category: 'Engineering & DevOps' };
    case 'inbox': return { kind: 'inbox' };
    case 'wizard': return { kind: 'wizard' };
    case 'settings': return { kind: 'settings' };
    default: return { kind: 'overview' };
  }
}
