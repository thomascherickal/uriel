import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { useState } from 'react';
import { createThomasDefaultState } from '../../../data/presets';
import { DetailPaneRouter } from '../../../components/explorer/DetailPaneRouter';
import type { ExplorerNodeTarget } from '../../../services/explorerTree';
import { exerciseAll, noop } from '../exerciser';

const base = createThomasDefaultState();
const categories = [...new Set(base.mcpConnectors.map((c) => c.category))];
const targets: ExplorerNodeTarget[] = [
  { kind: 'overview' }, { kind: 'rail' }, { kind: 'focus' }, { kind: 'quotas' }, { kind: 'habits' },
  { kind: 'sleep' }, { kind: 'scheduler' }, { kind: 'day-blocks' }, { kind: 'saturday' },
  { kind: 'mcp-permissions' }, { kind: 'inbox' }, { kind: 'wizard' }, { kind: 'customization' },
  { kind: 'standalone' }, { kind: 'settings' },
  { kind: 'project', projectId: base.projects[0].id }, { kind: 'project', projectId: 'missing' },
  { kind: 'ai-provider', providerId: 'claude' },
  { kind: 'mcp-category', category: categories[0] },
];

function Host({ target, empty }: { target: ExplorerNodeTarget; empty?: boolean }) {
  const [state, setState] = useState(() => (empty ? { ...base, projects: [] } : base));
  const [t, setT] = useState(target);
  return (
    <DetailPaneRouter target={t} state={state} focusMinutes={25} canInstallPwa onSelectTarget={setT}
      onChangeState={setState} onAskAi={() => undefined} onRunCheckInNow={() => undefined}
      onInstallPwa={() => undefined} onWizardDone={() => undefined} onPushGist={noop}
      onPullAndMergeGist={noop} onMergeLocalDiskFile={noop} />
  );
}

describe('DetailPaneRouter', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }));
    vi.stubGlobal('confirm', () => true);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it.each(targets.map((t) => [JSON.stringify(t), t] as const))('renders and survives %s', (_n, target) => {
    const { container, unmount } = render(<Host target={target} />);
    expect(container.firstChild).not.toBeNull();
    exerciseAll(container, 2);
    unmount();
  });

  it('renders nothing for a project target when there are no projects', () => {
    const { container } = render(<Host target={{ kind: 'project', projectId: 'x' }} empty />);
    expect(container.firstChild).toBeNull();
  });
});
