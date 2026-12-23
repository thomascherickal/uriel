import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { props, resetHarness } from '../screens/appHarness';
import { App } from '../../App';

beforeEach(() => resetHarness());

describe('assistant drawer in the app', () => {
  it('opens Settings from the drawer and cycles the sidebar theme through all six', () => {
    render(<App />);
    act(() => { void props.TopbarActions.onOpenAssistant(); });
    act(() => { void props.AiAssistantDrawer.onOpenSettings(); });
    expect(props.DetailPaneRouter.target).toEqual({ kind: 'settings' });
    const seen = [document.documentElement.dataset.theme];
    for (let i = 0; i < 6; i++) { act(() => { void props.ProjectExplorer.onToggleTheme(); }); seen.push(document.documentElement.dataset.theme); }
    expect(new Set(seen).size).toBe(6);
    expect(seen[0]).toBe(seen[6]);
  });

  it('starts in Basic mode, switches both ways, and follows the tooltip setting', () => {
    render(<App />);
    expect(props.TopbarActions.uiMode).toBe('basic');
    act(() => { void props.TopbarActions.onToggleMode(); });
    expect(props.TopbarActions.uiMode).toBe('advanced');
    act(() => { void props.TopbarActions.onToggleMode(); });
    expect(props.TopbarActions.uiMode).toBe('basic');
    expect(props.TopbarActions.showTooltips).toBe(true);
    act(() => { void props.TopbarActions.onToggleTooltips(); });
    expect(props.TopbarActions.showTooltips).toBe(false);
    act(() => { void props.TopbarActions.onToggleTooltips(); });
    expect(props.TopbarActions.showTooltips).toBe(true);
  });
});
