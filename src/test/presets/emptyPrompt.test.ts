import { describe, expect, it } from 'vitest';
import { createBlankSupervisorState } from '../../data/presets';
import { buildContextPrompt } from '../../lib/ai/prompt';

describe('assistant prompt for a blank start', () => {
  it('says "None yet" when there are no projects, quotas or habits', () => {
    const blank = { ...createBlankSupervisorState(), projects: [], weeklyQuotas: [], habits: [] };
    const prompt = buildContextPrompt(blank, 'Plan my day');
    expect(prompt.match(/None yet/g)).toHaveLength(3);
  });
});
