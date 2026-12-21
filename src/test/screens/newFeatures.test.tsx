import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { useGlobalShortcuts } from '../../hooks/useGlobalShortcuts';
import { ShortcutsModal } from '../../components/common/ShortcutsModal';
import { FocusInsightsCard } from '../../components/focus/FocusInsightsCard';
import { YourDataCard } from '../../components/views/YourDataCard';
import { AboutUrielCard } from '../../components/views/AboutUrielCard';
import * as portability from '../../services/dataPortability';

afterEach(() => vi.restoreAllMocks());
const press = (init: KeyboardEventInit, target: EventTarget = window) => act(() => { target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, ...init })); });

describe('useGlobalShortcuts', () => {
  it('toggles the palette, the assistant and the shortcut list, and ignores ? while typing', () => {
    const palette = vi.fn(); const assistant = vi.fn();
    const { result, unmount } = renderHook(() => useGlobalShortcuts(palette, assistant));
    press({ key: 'k', ctrlKey: true });
    expect(palette.mock.calls[0][0](false)).toBe(true);
    press({ key: 'K', metaKey: true, shiftKey: true });
    expect(palette).toHaveBeenCalledTimes(1);
    press({ key: 'A', ctrlKey: true, shiftKey: true });
    expect(assistant.mock.calls[0][0](true)).toBe(false);
    press({ key: '?' });
    expect(result.current.showShortcuts).toBe(true);
    press({ key: '?', ctrlKey: true });
    expect(result.current.showShortcuts).toBe(true);
    press({ key: 'Escape' });
    expect(result.current.showShortcuts).toBe(false);
    const input = document.createElement('input'); document.body.appendChild(input);
    press({ key: '?' }, input);
    expect(result.current.showShortcuts).toBe(false);
    const editable = document.createElement('div'); Object.defineProperty(editable, 'isContentEditable', { value: true }); document.body.appendChild(editable);
    press({ key: '?' }, editable);
    press({ key: 'x' });
    expect(result.current.showShortcuts).toBe(false);
    unmount();
    press({ key: 'k', ctrlKey: true });
    expect(palette).toHaveBeenCalledTimes(1);
  });
});

describe('ShortcutsModal', () => {
  it('lists every shortcut and closes', () => {
    const onClose = vi.fn();
    render(<ShortcutsModal onClose={onClose} />);
    expect(screen.getByRole('dialog', { name: 'Keyboard shortcuts' })).toHaveTextContent('Ctrl / ⌘ + K');
    fireEvent.click(screen.getByRole('button', { name: 'Close keyboard shortcuts' }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('FocusInsightsCard', () => {
  it('charts the week and names the top target', () => {
    const now = new Date('2026-12-21T12:00:00Z');
    const sessions = [{ id: 's', targetType: 'project' as const, targetId: 'p', targetLabel: 'Book', durationMinutes: 40, distractions: 1, completedAt: '2026-12-21T09:00:00Z' }];
    const { rerender } = render(<FocusInsightsCard sessions={sessions} now={now} />);
    expect(screen.getByText('40 min')).toBeInTheDocument();
    expect(screen.getByText('Book (40m)')).toBeInTheDocument();
    expect(screen.getByText(/1-day streak/)).toBeInTheDocument();
    rerender(<FocusInsightsCard sessions={[]} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});

describe('Settings cards', () => {
  it('exports readable JSON and a deadlines calendar', () => {
    const download = vi.spyOn(portability, 'downloadText').mockImplementation(() => undefined);
    render(<YourDataCard state={createThomasDefaultState()} />);
    fireEvent.click(screen.getByRole('button', { name: /Export Readable JSON/ }));
    fireEvent.click(screen.getByRole('button', { name: /Export Deadlines to Calendar/ }));
    expect(download.mock.calls.map((c) => c[2])).toEqual(['application/json', 'text/calendar']);
  });

  it('states the free and open-source promise', () => {
    render(<AboutUrielCard />);
    expect(screen.getByText('MIT Licence')).toBeInTheDocument();
    expect(screen.getByText(/no trials, licence keys or payments/)).toBeInTheDocument();
  });
});
