import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../data/presets';
import {
  buildExplorerSections, getLabelForTarget, getSliceKeyForTarget,
  resolveTargetForScreen, targetToId, type ExplorerNodeTarget,
} from '../services/explorerTree';
import { ProjectExplorer } from '../components/explorer/ProjectExplorer';
import { DetailPaneRouter } from '../components/explorer/DetailPaneRouter';
import { htmlPartialsPlugin, resolveHtmlIncludes } from '../../vite-html-partials';
import type { ScreenKey } from '../types';

describe('2-Level Project Explorer, Single-Card Detail Pane, and Modular HTML Partials', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  it('resolves modular HTML partial includes via Vite plugin', () => {
    const root = path.resolve(process.cwd());
    const out = resolveHtmlIncludes('<head><!-- @include html/head-icons.html --></head>', root);
    expect(out).toContain('/icons/icon.svg');
    const plugin = htmlPartialsPlugin(root);
    const hook = plugin.transformIndexHtml as { order: string; handler: (html: string) => string };
    expect(hook.order).toBe('pre');
    expect(hook.handler('<body><!-- @include html/body-shell.html --></body>')).toContain('<div id="root"></div>');
    const defaultPlugin = htmlPartialsPlugin();
    expect(defaultPlugin.name).toBe('digital-supervisor-html-partials');
    (defaultPlugin.configResolved as (c: { root: string }) => void)({ root });
    (plugin.configResolved as (c: { root: string }) => void)({ root });
  });

  it('builds 2-level explorer sections and maps every ScreenKey & ExplorerNodeTarget', () => {
    const state = createThomasDefaultState();
    const sections = buildExplorerSections(state);
    expect(sections).toHaveLength(6);
    expect(sections.find((s) => s.id === 'ai')?.items).toHaveLength(16);
    expect(sections.find((s) => s.id === 'mcp')?.items).toHaveLength(7);

    const targets: ExplorerNodeTarget[] = [
      { kind: 'overview' }, { kind: 'rail' }, { kind: 'focus' },
      { kind: 'project', projectId: state.projects[0].id }, { kind: 'quotas' },
      { kind: 'habits' }, { kind: 'sleep' }, { kind: 'scheduler' },
      { kind: 'day-blocks' }, { kind: 'saturday' }, { kind: 'ai-provider', providerId: 'openrouter' },
      { kind: 'mcp-permissions' }, { kind: 'mcp-category', category: 'Data & Cloud' },
      { kind: 'inbox' }, { kind: 'wizard' }, { kind: 'customization' }, { kind: 'settings' }, { kind: 'standalone' },
    ];
    for (const t of targets) {
      expect(targetToId(t)).toBeTruthy();
      expect(getSliceKeyForTarget(t)).toBeTruthy();
      expect(getLabelForTarget(t, state)).toBeTruthy();
    }
    expect(getLabelForTarget({ kind: 'project', projectId: 'missing' }, state)).toBe('Command Overview');

    const screens: ScreenKey[] = ['command', 'focus', 'goals', 'habits', 'sleep', 'inbox', 'mcp', 'ai', 'saturday', 'scheduler', 'wizard', 'settings'];
    for (const s of screens) expect(resolveTargetForScreen(s, state)).toBeTruthy();
    expect(resolveTargetForScreen('goals', { ...state, projects: [] }).kind).toBe('quotas');
    expect(resolveTargetForScreen('ai', { ...state, aiProviders: [] })).toEqual({ kind: 'ai-provider', providerId: 'claude' });
    const custom = buildExplorerSections({ ...state, sleepTimer: undefined, gmailDigest: state.gmailDigest.map((m) => ({ ...m, handled: true })), aiProviders: state.aiProviders.map((p) => (p.id === 'claude' ? { ...p, isDefault: true } : p)) });
    expect(custom).toHaveLength(6);
    expect(custom.find((s) => s.id === 'ai')?.items.find((i) => i.id === 'ai:claude')?.badge).toBe('DEFAULT');
  });

  it('filters left Project Explorer labels and shows only one detail card at a time on the right', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onSelect = vi.fn();
    render(
      <ProjectExplorer
        startOpen state={state} selectedTarget={{ kind: 'overview' }} canInstallPwa={false}
        onSelectTarget={onSelect} onInstallPwa={vi.fn()} onToggleTheme={vi.fn()} onLockVault={vi.fn()}
      />
    );
    await user.type(screen.getByLabelText(/Filter Project Explorer/i), 'OpenRouter');
    await user.click(screen.getByRole('button', { name: /OpenRouter/i }));
    expect(onSelect).toHaveBeenCalledWith({ kind: 'ai-provider', providerId: 'openrouter' });

    const { rerender } = render(
      <DetailPaneRouter
        target={{ kind: 'overview' }} state={state} focusMinutes={25} canInstallPwa={false}
        onSelectTarget={onSelect} onChangeState={vi.fn()} onRunCheckInNow={vi.fn()} onInstallPwa={vi.fn()}
        onWizardDone={vi.fn()} onPushGist={vi.fn()} onPullAndMergeGist={vi.fn()} onMergeLocalDiskFile={vi.fn()}
      />
    );
    expect(screen.getByLabelText(/Command Overview Detail Card/i)).toBeInTheDocument();

    rerender(
      <DetailPaneRouter
        target={{ kind: 'mcp-category', category: 'Data & Cloud' }} state={state} focusMinutes={25} canInstallPwa={false}
        onSelectTarget={onSelect} onChangeState={vi.fn()} onRunCheckInNow={vi.fn()} onInstallPwa={vi.fn()}
        onWizardDone={vi.fn()} onPushGist={vi.fn()} onPullAndMergeGist={vi.fn()} onMergeLocalDiskFile={vi.fn()}
      />
    );
    expect(screen.queryByLabelText(/Command Overview Detail Card/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Data & Cloud MCP Category Card/i)).toBeInTheDocument();
  });
});
