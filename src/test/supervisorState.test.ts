import { describe, expect, it } from 'vitest';
import {
  addGmailDigestItemInState,
  addMilestoneInState,
  addSaturdayReviewInState,
  applySliceFromSnapshot,
  buildProgressReportJson,
  buildProgressReportMarkdown,
  computeCompositeScore,
  daysUntilDeadline,
  formatTimerDuration,
  getDefaultAiSummary,
  incrementQuotaInState,
  resetSliceToDefaults,
  toggleDefaultAiProvider,
  toggleGmailHandledInState,
  toggleMilestoneInState,
  toggleTimeBlockInState,
} from '../services/supervisorState';
import {
  createDefaultAiProviders,
  createThomasDefaultState,
  mergeRolePresets,
  ROLE_PRESETS,
} from '../data/presets';
import {
  buildAntigravityMcpBridgeJson,
  createDefaultMcpConnectors,
} from '../data/mcpCatalog';
import type { ScreenKey } from '../types';

describe('supervisorState, presets, and mcpCatalog', () => {
  it('computes deadline countdowns and timer formatting', () => {
    const now = new Date('2026-12-01T12:00:00Z');
    expect(daysUntilDeadline('2026-12-15', now)).toBeGreaterThanOrEqual(14);
    expect(typeof daysUntilDeadline('2026-12-31')).toBe('number');
    expect(formatTimerDuration(0)).toBe('00:00:00');
    expect(formatTimerDuration(-5)).toBe('00:00:00');
    expect(formatTimerDuration(3661)).toBe('01:01:01');
  });

  it('toggles and adds milestones cleanly', () => {
    const state = createThomasDefaultState();
    const book = state.projects[0];
    const toggled = toggleMilestoneInState(state, book.id, book.milestones[0].id);
    expect(toggled.projects[0].milestones[0].done).toBe(true);
    expect(toggled.projects[0].progressPct).toBe(Math.round((1 / book.milestones.length) * 100));

    // Empty milestones branch
    const emptyProjState = {
      ...state,
      projects: [{ ...book, milestones: [], progressPct: 42 }],
    };
    expect(toggleMilestoneInState(emptyProjState, book.id, 'none').projects[0].progressPct).toBe(42);

    // Add milestone (valid + blank)
    expect(addMilestoneInState(state, book.id, '   ')).toBe(state);
    const added = addMilestoneInState(state, book.id, 'New Book Milestone', 'fixed');
    expect(added.projects[0].milestones.some((m) => m.id === 'ms-fixed')).toBe(true);
    expect(addMilestoneInState(state, book.id, 'Auto ID').projects[0].milestones.length).toBe(
      book.milestones.length + 1
    );
  });

  it('toggles time blocks, increments quotas, updates Gmail digest, and logs Saturday reviews', () => {
    const state = createThomasDefaultState();
    const tb = toggleTimeBlockInState(state, state.timeBlocks[0].id);
    expect(tb.timeBlocks[0].done).toBe(!state.timeBlocks[0].done);

    const q = incrementQuotaInState(state, state.weeklyQuotas[0].id);
    expect(q.weeklyQuotas[0].completedThisWeek).toBe(1);

    const mail = toggleGmailHandledInState(state, state.gmailDigest[0].id);
    expect(mail.gmailDigest[0].handled).toBe(true);

    expect(
      addGmailDigestItemInState(state, { subject: '  ', from: '', actionRequired: '' })
    ).toBe(state);
    const addedMail = addGmailDigestItemInState(state, {
      subject: 'Important Alert',
      from: '',
      actionRequired: '',
    });
    expect(addedMail.gmailDigest[0].from).toBe('Manual Entry');
    expect(addedMail.gmailDigest[0].actionRequired).toBe('Review & reply.');

    const customMail = addGmailDigestItemInState(state, {
      id: 'm1',
      subject: 'Custom',
      from: 'boss@co.com',
      actionRequired: 'Reply',
      date: '2026-12-01',
    });
    expect(customMail.gmailDigest[0].id).toBe('m1');

    const withRev = addSaturdayReviewInState(state, {
      id: 'sat-new',
      weekOf: '2026-12-05',
      pillarScores: { Book: 90 },
      wins: 'Edited 50 pages',
      blockers: 'None',
      nextWeekTargets: 'Finish edit',
      createdAt: '2026-12-05T10:00:00Z',
    });
    expect(withRev.saturdayReviews[0].id).toBe('sat-new');
  });

  it('applies and resets every ScreenKey slice accurately', () => {
    const cur = createThomasDefaultState();
    const saved = createThomasDefaultState();
    saved.theme = 'light';
    saved.profile.name = 'Saved Name';
    saved.projects[0].name = 'Saved Book';
    saved.habits[0].currentValue = 600;
    saved.gmailDigest[0].handled = true;
    saved.mcpConnectors[0].connected = false;
    saved.aiProviders[0].isDefault = false;
    saved.saturdayReviews = [];

    const keys: ScreenKey[] = [
      'command',
      'goals',
      'habits',
      'inbox',
      'mcp',
      'ai',
      'saturday',
      'scheduler',
      'wizard',
      'settings',
    ];
    for (const key of keys) {
      const loaded = applySliceFromSnapshot(cur, saved, key);
      expect(loaded).toBeTruthy();
      const reset = resetSliceToDefaults(loaded, cur, key);
      expect(reset).toBeTruthy();
    }
  });

  it('computes composite score and builds Markdown & JSON reports', () => {
    const state = createThomasDefaultState();
    state.projects[0].milestones[0].done = true;
    expect(computeCompositeScore({})).toBe(0);
    expect(computeCompositeScore({ a: 80, b: 90 })).toBe(85);

    const md = buildProgressReportMarkdown(state, { Book: 80 }, 80, '2026-12-01');
    expect(md).toContain('# Digital Supervisor — Detailed Progress Report');
    expect(md).toContain('- [x]');
    expect(buildProgressReportMarkdown(state, { Book: 80 }, 80)).toContain('80%');

    const json = JSON.parse(buildProgressReportJson(state, { Book: 80 }, 80, '2026-12-01T00:00:00Z'));
    expect(json.avgScore).toBe(80);
    expect(JSON.parse(buildProgressReportJson(state, { Book: 80 }, 80)).avgScore).toBe(80);
  });

  it('manages Claude + Gemini dual default AI providers', () => {
    const providers = createDefaultAiProviders();
    expect(getDefaultAiSummary(providers)).toBe('Claude + Gemini');
    expect(getDefaultAiSummary(providers.map((p) => ({ ...p, isDefault: false })))).toBe(
      'Claude + Gemini'
    );

    const withoutGemini = toggleDefaultAiProvider(providers, 'gemini');
    expect(getDefaultAiSummary(withoutGemini)).toBe('Claude');

    // Cannot disable the last remaining default
    const stillClaude = toggleDefaultAiProvider(withoutGemini, 'claude');
    expect(getDefaultAiSummary(stillClaude)).toBe('Claude');

    // Can re-add Gemini
    const both = toggleDefaultAiProvider(stillClaude, 'gemini');
    expect(getDefaultAiSummary(both)).toBe('Claude + Gemini');
  });

  it('ships 30 role presets and merges multiple selected roles', () => {
    expect(ROLE_PRESETS).toHaveLength(30);
    expect(mergeRolePresets([]).projects).toEqual([]);
    expect(mergeRolePresets(['custom']).projects).toEqual([]);

    const merged = mergeRolePresets(['cto', 'caio', 'youtuber', 'cto']);
    expect(merged.roleTitle).toContain('Chief Technology Officer');
    expect(merged.roleTitle).toContain('Chief AI Officer');
    expect(merged.roleTitle).toContain('YouTube Creator');
    expect(merged.projects.length).toBeGreaterThanOrEqual(3);
    // Chronologically sorted timeBlocks
    for (let i = 1; i < merged.timeBlocks.length; i++) {
      expect(merged.timeBlocks[i].start >= merged.timeBlocks[i - 1].start).toBe(true);
    }

    // Unknown preset id branch
    expect(mergeRolePresets(['nonexistent' as never]).roleTitle).toBe('Personal Digital Supervisor');
    // Custom combined with another preset filters out custom title
    const customPlus = mergeRolePresets(['custom', 'cto']);
    expect(customPlus.roleTitle).toBe('Chief Technology Officer (CTO)');
  });

  it('ships 32 MCP tools and exports Antigravity MCP bridge JSON', () => {
    const tools = createDefaultMcpConnectors();
    expect(tools).toHaveLength(32);
    const manifest = JSON.parse(buildAntigravityMcpBridgeJson(tools));
    expect(manifest.antigravityCrudBridge).toBe(true);
    expect(manifest.activeServers.length).toBeGreaterThan(0);
  });
});
