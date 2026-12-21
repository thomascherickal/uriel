import { act, fireEvent } from '@testing-library/react';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const VALUES: Record<string, string> = {
  number: '7', time: '09:15', date: '2026-03-04', email: 'a@b.co', text: 'val', password: 'pw', url: 'https://x.io',
};

function set(el: Field, mode: 'value' | 'empty' | 'alt') {
  if (el.disabled) return;
  if (el instanceof HTMLSelectElement) {
    const opts = [...el.options];
    const pick = mode === 'alt' ? opts[opts.length - 1] : opts[0];
    if (pick) fireEvent.change(el, { target: { value: pick.value } });
  } else if (el.type === 'checkbox' || el.type === 'radio') fireEvent.click(el);
  else if (el.type !== 'file' && el.type !== 'hidden') {
    const v = mode === 'empty' ? '' : (VALUES[el.type] ?? 'val') + (mode === 'alt' ? '2' : '');
    fireEvent.change(el, { target: { value: el.type === 'number' && mode === 'alt' ? '150' : v } });
  }
}

const fields = (root: HTMLElement) => [...root.querySelectorAll<Field>('input,select,textarea')];
const buttons = (root: HTMLElement, add?: boolean) =>
  [...root.querySelectorAll('button')].filter((b) => !add || /^(\+|\s)*(add|create|save)/i.test(b.textContent?.trim() ?? ''));

/**
 * Drives a controlled editor through empty-add clicks, value/empty/alt edits for every field,
 * then add and finally every remaining button (including destructive ones).
 */
export function exerciseForm(root: HTMLElement) {
  buttons(root, true).forEach((b) => act(() => { fireEvent.click(b); }));
  (['value', 'empty', 'alt', 'value'] as const).forEach((mode) => {
    fields(root).forEach((f) => act(() => set(f, mode)));
    buttons(root, true).forEach((b) => act(() => { fireEvent.click(b); }));
  });
  for (let i = 0; i < 3; i++) {
    const n = root.querySelectorAll('button').length;
    for (let j = 0; j < n; j++) {
      const b = root.querySelectorAll('button')[j];
      if (b && !b.disabled && b.getAttribute('role') !== 'tab') act(() => { fireEvent.click(b); });
    }
  }
}
