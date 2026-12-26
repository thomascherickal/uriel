import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import { mergeVaultStates } from '../services/vaultMerge';

describe('vaultMerge (ADR-0001 monotonic union merge)', () => {
  it('preserves completed milestones, higher habit/quota counts, and unions reviews & focus sessions', () => {
    const local = createThomasDefaultState();
    local.updatedAt = '2026-12-01T10:00:00Z';
    local.projects[0].milestones[0].done = true;
    local.habits[0].currentValue = 450;
    local.weeklyQuotas[0].completedThisWeek = 2;
    local.focusSessions = [
      { id: 'f1', targetType: 'project', targetId: 'proj-book', targetLabel: 'Book', durationMinutes: 30, distractions: 0, completedAt: '2026-12-01T10:00:00Z' },
    ];

    const remote = createThomasDefaultState();
    remote.updatedAt = '2026-12-01T11:00:00Z';
    remote.projects[0].milestones[1].done = true;
    remote.habits[0].currentValue = 300;
    remote.habits[2].currentValue = 90;
    remote.weeklyQuotas[0].completedThisWeek = 1;
    remote.focusSessions = [
      { id: 'f1', targetType: 'project', targetId: 'proj-book', targetLabel: 'Book', durationMinutes: 30, distractions: 0, completedAt: '2026-12-01T11:00:00Z' },
      { id: 'f2', targetType: 'habit', targetId: 'hab-violin', targetLabel: 'Violin', durationMinutes: 60, distractions: 1, completedAt: '2026-12-01T17:00:00Z' },
    ];
    remote.saturdayReviews = [
      { ...remote.saturdayReviews[0], createdAt: '2026-12-01T20:00:00Z' },
      { id: 'sat-remote', weekOf: '2026-12-05', pillarScores: { Book: 90 }, wins: 'W', blockers: 'B', nextWeekTargets: 'T', createdAt: '2026-12-05T12:00:00Z' },
    ];

    const merged = mergeVaultStates(local, remote);
    expect(merged.projects[0].milestones[0].done).toBe(true);
    expect(merged.projects[0].milestones[1].done).toBe(true);
    expect(merged.habits[0].currentValue).toBe(450);
    expect(merged.habits[2].currentValue).toBe(90);
    expect(merged.weeklyQuotas[0].completedThisWeek).toBe(2);
    expect(merged.focusSessions).toHaveLength(2);
    expect(merged.saturdayReviews).toHaveLength(2);

    // Local newer + empty milestones + undefined focusSessions + same-ID local-newer review/session
    const localNewer = {
      ...local,
      updatedAt: '2026-12-02T00:00:00Z',
      saturdayReviews: [{ ...local.saturdayReviews[0], createdAt: '2026-12-09T00:00:00Z', wins: 'Local Newer' }],
      focusSessions: [{ id: 'f1', targetType: 'project' as const, targetId: 'proj-book', targetLabel: 'Book', durationMinutes: 30, distractions: 0, completedAt: '2026-12-09T00:00:00Z' }],
      projects: [{ ...local.projects[0], milestones: [], progressPct: 60 }],
    };
    const remoteOlder = {
      ...remote,
      updatedAt: '2026-12-01T00:00:00Z',
      saturdayReviews: [{ ...remote.saturdayReviews[0], createdAt: '2026-12-01T00:00:00Z', wins: 'Remote Older' }],
      focusSessions: [{ id: 'f1', targetType: 'project' as const, targetId: 'proj-book', targetLabel: 'Book', durationMinutes: 30, distractions: 0, completedAt: '2026-12-01T00:00:00Z' }],
      projects: [{ ...remote.projects[0], milestones: [], progressPct: 40 }],
    };
    const merged2 = mergeVaultStates(localNewer, remoteOlder);
    expect(merged2.projects[0].progressPct).toBe(60);
    expect(merged2.saturdayReviews.find((r) => r.id === local.saturdayReviews[0].id)?.wins).toBe('Local Newer');
    expect(mergeVaultStates({ ...local, focusSessions: undefined }, { ...remote, focusSessions: undefined }).focusSessions).toEqual([]);
  });
});
