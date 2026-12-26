import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createBlankSupervisorState } from '../../data/presets';
import { useUndoableState } from '../../hooks/useUndoableState';
import { AUTOSAVE_DELAY_MS, useAutosave } from '../../hooks/useAutosave';

const m = vi.hoisted(() => ({ persist: vi.fn() }));
vi.mock('../../lib/persistVault', () => ({ persistVault: m.persist }));

const wait = () => act(async () => { await vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY_MS); });
beforeEach(() => { vi.useFakeTimers(); m.persist.mockReset().mockResolvedValue({}); });
afterEach(() => vi.useRealTimers());

describe('useUndoableState', () => {
  it('records edits, groups quick ones and undoes them', () => {
    const { result } = renderHook(() => useUndoableState(createBlankSupervisorState));
    const name = () => result.current.state.profile.name;
    const rename = (n: string) => act(() => result.current.setState((s) => ({ ...s, profile: { ...s.profile, name: n } })));
    act(() => result.current.undo());
    rename('a'); rename('ab');
    act(() => vi.advanceTimersByTime(2000));
    rename('abc');
    act(() => result.current.setState((s) => ({ ...s, updatedAt: 'later' })));
    expect(result.current.edits).toBe(3);
    act(() => result.current.undo());
    expect(name()).toBe('ab');
    act(() => result.current.undo());
    expect(name()).toBe('');
    expect(result.current.canUndo).toBe(false);
  });
  it('loads data without history and ignores an unchanged replace', () => {
    const { result } = renderHook(() => useUndoableState(createBlankSupervisorState));
    act(() => result.current.setState({ ...result.current.state, theme: 'light' }));
    act(() => result.current.replaceState((s) => s));
    expect(result.current.canUndo).toBe(true);
    act(() => result.current.replaceState(createBlankSupervisorState()));
    expect(result.current.canUndo).toBe(false);
    expect(result.current.edits).toBe(1);
  });
});

describe('useAutosave', () => {
  const state = createBlankSupervisorState();
  const setup = () => {
    const onSaved = vi.fn();
    const hook = renderHook((p: { edits: number; active: boolean }) => useAutosave({ ...p, state, email: 'a@b.c', onSaved }), { initialProps: { edits: 0, active: true } });
    return { ...hook, onSaved };
  };
  it('saves once after a burst of edits', async () => {
    const h = setup();
    h.rerender({ edits: 1, active: true }); h.rerender({ edits: 2, active: true });
    await wait();
    expect(m.persist).toHaveBeenCalledTimes(1);
    expect(h.onSaved).toHaveBeenCalled();
  });
  it('saves at once when the page hides, and retries after a failure', async () => {
    const h = setup();
    await act(async () => { window.dispatchEvent(new Event('pagehide')); });
    expect(m.persist).not.toHaveBeenCalled();
    m.persist.mockRejectedValueOnce(new Error('full'));
    h.rerender({ edits: 1, active: true });
    await act(async () => { window.dispatchEvent(new Event('pagehide')); });
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(m.persist).toHaveBeenCalledTimes(2);
    expect(h.onSaved).toHaveBeenCalledTimes(1);
  });
  it('does not save while inactive or paused, until resumed', async () => {
    const h = setup();
    h.rerender({ edits: 1, active: false });
    act(() => h.result.current.pause());
    h.rerender({ edits: 2, active: true });
    await wait();
    expect(m.persist).not.toHaveBeenCalled();
    act(() => h.result.current.resume());
    h.rerender({ edits: 3, active: true });
    await wait();
    expect(m.persist).toHaveBeenCalledTimes(1);
  });
});
