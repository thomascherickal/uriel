import { describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import { completeFocusSession, playFocusChime } from '../services/focusEngine';

describe('focusEngine', () => {
  it('auto-credits linked habit (mins and non-mins) and logs distractions', () => {
    const state = createThomasDefaultState();
    const now = new Date('2026-12-01T17:00:00Z');
    const afterViolin = completeFocusSession(state, {
      targetType: 'habit',
      targetId: 'hab-violin',
      targetLabel: 'Focused Violin Practice',
      durationMinutes: 45,
      distractions: 2,
      notes: 'Bach Partita',
      now,
    });
    expect(afterViolin.habits.find((h) => h.id === 'hab-violin')?.currentValue).toBe(45);
    expect(afterViolin.focusSessions?.[0].distractions).toBe(2);

    // Non-mins habit credits +1
    const afterMuscle = completeFocusSession(afterViolin, {
      targetType: 'habit',
      targetId: 'hab-muscle',
      targetLabel: '4:00 PM Muscle',
      durationMinutes: 40,
      distractions: 0,
    });
    expect(afterMuscle.habits.find((h) => h.id === 'hab-muscle')?.currentValue).toBe(1);
  });

  it('auto-credits linked anchor project progressPct and handles missing focusSessions array', () => {
    const state = { ...createThomasDefaultState(), focusSessions: undefined };
    const beforePct = state.projects[0].progressPct;
    const next = completeFocusSession(state, {
      targetType: 'project',
      targetId: state.projects[0].id,
      targetLabel: state.projects[0].name,
      durationMinutes: 60,
      distractions: 1,
    });
    expect(next.projects[0].progressPct).toBeGreaterThan(beforePct);
    expect(next.focusSessions).toHaveLength(1);
  });

  it('plays Web Audio chime when AudioContext is available and returns false when absent', () => {
    const orig = (globalThis as Record<string, unknown>).AudioContext;
    delete (globalThis as Record<string, unknown>).AudioContext;
    expect(playFocusChime()).toBe(false);

    class MockAudioContext {
      currentTime = 0;
      destination = {};
      createOscillator = () => ({
        type: 'sine',
        frequency: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      });
      createGain = () => ({
        gain: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
      });
    }
    vi.stubGlobal('AudioContext', MockAudioContext);
    expect(playFocusChime()).toBe(true);
    (globalThis as Record<string, unknown>).AudioContext = orig;
  });
});
