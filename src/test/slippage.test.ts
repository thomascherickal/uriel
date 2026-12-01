import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import { evaluateAllSlippage, evaluateProjectSlippage } from '../services/slippage';

describe('slippage radar', () => {
  const now = new Date('2026-12-02T12:00:00Z');

  it('flags red for overdue deadline or overdue milestones', () => {
    const state = createThomasDefaultState();
    const pastProj = { ...state.projects[0], deadline: '2026-11-20' };
    expect(evaluateProjectSlippage(pastProj, now).level).toBe('red');
    expect(evaluateProjectSlippage(pastProj, now).reason).toContain('Deadline passed');

    const overdueMsProj = {
      ...state.projects[0],
      deadline: '2026-12-31',
      milestones: [{ ...state.projects[0].milestones[0], dueDate: '2026-11-28', done: false }],
    };
    const r = evaluateProjectSlippage(overdueMsProj, now);
    expect(r.level).toBe('red');
    expect(r.overdueCount).toBe(1);
  });

  it('flags red for high velocity, amber for watch, and on-track when done or calm', () => {
    const state = createThomasDefaultState();
    // Sentinel-RAG: 14d left, 35% progress -> red
    const rag = evaluateProjectSlippage(state.projects[1], now);
    expect(rag.level).toBe('red');

    // Book: 30d left, 48% progress, 6 milestones -> amber
    const book = evaluateProjectSlippage(state.projects[0], now);
    expect(book.level).toBe('amber');

    // All milestones done -> on-track
    const doneProj = {
      ...state.projects[2],
      milestones: state.projects[2].milestones.map((m) => ({ ...m, done: true })),
    };
    expect(evaluateProjectSlippage(doneProj, now).level).toBe('on-track');

    // Healthy far-future project -> on-track
    const calmProj = {
      ...state.projects[2],
      deadline: '2027-06-30',
      progressPct: 70,
      milestones: [{ ...state.projects[2].milestones[0], dueDate: '2027-05-01', done: false }],
    };
    expect(evaluateProjectSlippage(calmProj, now).level).toBe('on-track');
    expect(evaluateProjectSlippage(calmProj).level).toBe('on-track');
  });

  it('ranks red before amber before on-track in evaluateAllSlippage', () => {
    const state = createThomasDefaultState();
    const ranked = evaluateAllSlippage(state.projects, now);
    expect(ranked[0].level).toBe('red');
    expect(evaluateAllSlippage(state.projects).length).toBe(state.projects.length);
  });
});
