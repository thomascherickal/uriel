import { describe, it, expect, vi, afterEach } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { asProposal, extractChanges } from '../../services/assistantActions';
import { mergeChat } from '../../services/chatMerge';
import { formatHistory } from '../../lib/ai/chatPrompt';
import { askChromeAi, hasChromeAi } from '../../lib/ai/chromeAi';
import { askAiAssistant } from '../../lib/ai/assistant';
import type { AssistantMessage } from '../../types/chat';

const msg = (id: string, at: string, status?: 'pending' | 'approved'): AssistantMessage => ({
  id, role: 'assistant', text: id, timestamp: at,
  ...(status ? { changes: [{ command: 'focus 25', label: 'Focus', status }] } : {}),
});

function stubModel(availability: string, reply = 'Local answer') {
  const destroy = vi.fn();
  vi.stubGlobal('LanguageModel', { availability: async () => availability, create: async () => ({ prompt: async () => reply, destroy }) });
  return destroy;
}

describe('assistant changes, memory and on-device AI', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('only proposes commands that change data', () => {
    expect(asProposal('log reading 10')).toMatchObject({ status: 'pending' });
    expect(asProposal('toggle theme')).toBeNull();
    const out = extractChanges('Plan:\n- ACTION: **focus 25**\nACTION: focus 25\nACTION: delete everything\nDone');
    expect(out.changes.map((c) => c.command)).toEqual(['focus 25']);
    expect(out.text).toBe('Plan:\nACTION: delete everything\nDone');
  });

  it('merges conversations and keeps answered proposals', () => {
    const merged = mergeChat([msg('a', '1', 'approved'), msg('c', '3', 'pending')], [msg('a', '1', 'pending'), msg('b', '2'), msg('c', '3', 'approved')]);
    expect(merged.map((m) => m.id)).toEqual(['a', 'b', 'c']);
    expect(merged.map((m) => m.changes?.[0].status)).toEqual(['approved', undefined, 'approved']);
    expect(mergeChat()).toEqual([]);
  });

  it('formats earlier turns for follow-up questions', () => {
    expect(formatHistory([])).toBe('');
    expect(formatHistory([{ ...msg('hi', '1'), role: 'user' }, msg('yo', '2')])).toContain('User: hi\nAssistant: yo');
  });

  it('answers with Chrome built-in AI and shows the error when it is missing', async () => {
    expect(hasChromeAi()).toBe(false);
    await expect(askChromeAi('s', 'p')).rejects.toThrow('not available');
    const state = createThomasDefaultState();
    const missing = await askAiAssistant(state, 'Home', 'hi', 'chrome');
    expect(missing).toMatchObject({ providerName: 'Chrome built-in AI · error', error: true });
    expect(missing.summary).toContain('not available');
    const destroy = stubModel('available');
    expect(hasChromeAi()).toBe(true);
    expect(await askAiAssistant(state, 'Home', 'hi', 'chrome')).toEqual({ providerName: 'Chrome built-in AI', summary: 'Local answer' });
    expect(destroy).toHaveBeenCalled();
    stubModel('unavailable');
    await expect(askChromeAi('s', 'p')).rejects.toThrow('not available');
  });
});
