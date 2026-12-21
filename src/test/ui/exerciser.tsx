import { useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import type { ScreenKey, SupervisorState } from '../../types';
import { createThomasDefaultState } from '../../data/presets';
import { AppScreenRouter } from '../../components/shell/AppScreenRouter';

export const noop = async () => undefined;

/** Stateful host that renders one screen exactly as App does. */
export function RouterHost({ screen, initial }: { screen: ScreenKey; initial?: SupervisorState }) {
  const [state, setState] = useState(() => initial ?? createThomasDefaultState());
  const [current, setCurrent] = useState<ScreenKey>(screen);
  return (
    <AppScreenRouter
      screen={current} state={state} focusMinutes={25} canInstallPwa
      onNavigate={setCurrent} onChangeState={setState} onRunCheckInNow={() => undefined}
      onInstallPwa={() => undefined} onWizardDone={() => undefined}
      onPushGist={noop} onPullAndMergeGist={noop} onMergeLocalDiskFile={noop}
    />
  );
}

function fill(el: Element, round: number) {
  const input = el as HTMLInputElement;
  if (input.disabled || input.readOnly) return;
  const t = input.type;
  if (t === 'checkbox' || t === 'radio') return fireEvent.click(input);
  if (t === 'file' || t === 'hidden') return;
  const v = t === 'number' || t === 'range' ? String(round + 3) : t === 'time' ? '09:15'
    : t === 'date' ? '2026-03-04' : t === 'email' ? 'a@b.co' : `val${round}`;
  if (el.tagName === 'SELECT') {
    const opts = (el as HTMLSelectElement).options;
    if (opts.length) fireEvent.change(el, { target: { value: opts[round % opts.length].value } });
    return;
  }
  fireEvent.change(el, { target: { value: v } });
}

/** Clicks every button and edits every field, re-querying after each step so the UI can re-render. */
export function exerciseAll(root: HTMLElement, rounds = 2) {
  for (let r = 0; r < rounds; r++) {
    root.querySelectorAll('input,select,textarea').forEach((el) => act(() => fill(el, r)));
    const n = root.querySelectorAll('button').length;
    for (let i = 0; i < n; i++) {
      const b = root.querySelectorAll('button')[i];
      if (b && !b.disabled) act(() => { fireEvent.click(b); });
    }
  }
}

type User = { click: (el: Element) => Promise<void>; type: (el: Element, text: string) => Promise<void> };

/** Sequentially clicks each element (snapshot taken up-front). */
export const clickEach = (user: User, els: Iterable<Element>) =>
  [...els].reduce<Promise<void>>((p, el) => p.then(() => user.click(el)), Promise.resolve());

/** Sequentially types into each element. */
export const typeEach = (user: User, els: Iterable<Element>, text: string) =>
  [...els].reduce<Promise<void>>((p, el) => p.then(() => user.type(el, text)), Promise.resolve());
