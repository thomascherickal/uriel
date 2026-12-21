import { act, fireEvent } from '@testing-library/react';
import { exerciseAll } from '../ui/exerciser';

/** Empties every non-empty text, number, date and time field, to drive "cleared → undefined" branches. */
export function clearAll(root: HTMLElement) {
  root.querySelectorAll('input,textarea').forEach((el) => {
    const input = el as HTMLInputElement;
    if (['checkbox', 'radio', 'file', 'range', 'hidden'].includes(input.type) || input.disabled || !input.value) return;
    act(() => { fireEvent.change(input, { target: { value: '' } }); });
  });
}

/** Opens every collapsible card and editor (clicking each button), then fills and clears every field. */
export function sweep(root: HTMLElement, rounds = 2) {
  exerciseAll(root, rounds);
  clearAll(root);
}

/** Submits every form in the container. */
export function submitAll(root: HTMLElement) {
  root.querySelectorAll('form').forEach((f) => act(() => { fireEvent.submit(f); }));
}

/** Clicks each button in turn and, after every click, fills then clears every field it revealed. */
export function deepSweep(root: HTMLElement) {
  const n = root.querySelectorAll('button').length;
  for (let i = 0; i < n; i++) {
    const b = root.querySelectorAll('button')[i];
    if (!b || b.disabled) continue;
    act(() => { fireEvent.click(b); });
    exerciseFields(root);
    clearAll(root);
  }
}

function exerciseFields(root: HTMLElement) {
  root.querySelectorAll('input,select,textarea').forEach((el) => {
    const input = el as HTMLInputElement;
    if (input.disabled || ['file', 'hidden'].includes(input.type)) return;
    if (input.type === 'checkbox' || input.type === 'radio') { act(() => { fireEvent.click(input); }); return; }
    if (el.tagName === 'SELECT') {
      const opts = (el as HTMLSelectElement).options;
      const next = opts[(Array.from(opts).findIndex((o) => o.selected) + 1) % Math.max(1, opts.length)];
      if (next) act(() => { fireEvent.change(el, { target: { value: next.value } }); });
      return;
    }
    const v = { number: '7', range: '7', time: '06:45', date: '2027-02-03', email: 'z@y.co' }[input.type] ?? 'edited';
    act(() => { fireEvent.change(input, { target: { value: v } }); });
  });
}
