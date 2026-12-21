import { fireEvent } from '@testing-library/react';

/** Builds a stub component that renders one button per callback prop; clicking calls it with benign args. */
export function makeStub(name: string) {
  return function Stub(props: Record<string, unknown>) {
    return (
      <div data-stub={name}>
        {Object.entries(props).filter(([, v]) => typeof v === 'function').map(([k, fn]) => (
          <button key={k} type="button" onClick={() => {
            const f = fn as (...a: unknown[]) => unknown;
            if (k === 'onChangeState') f((s: unknown) => s);
            else f([], {}, 'x');
          }}>{`${name}.${k}`}</button>
        ))}
      </div>
    );
  };
}

/** Clicks every stub button, returning the clicked labels. */
export function clickAllStubButtons(root: HTMLElement): string[] {
  const done: string[] = [];
  root.querySelectorAll('button').forEach((b) => { fireEvent.click(b); done.push(b.textContent ?? ''); });
  return done;
}
