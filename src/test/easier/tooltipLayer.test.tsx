import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TooltipLayer } from '../../components/common/TooltipLayer';

const wordCount = (s: string | null) => (s ?? '').trim().split(/\s+/).length;

describe('TooltipLayer', () => {
  it('shows 30+ words on hover and focus, and hides on leave, blur and Escape', () => {
    render(<><TooltipLayer enabled /><button>Save</button><span>plain</span></>);
    const btn = screen.getByText('Save');
    fireEvent.mouseOver(btn);
    expect(wordCount(screen.getByRole('tooltip').textContent)).toBeGreaterThanOrEqual(30);
    expect(btn.getAttribute('aria-describedby')).toBe('uriel-tooltip');
    fireEvent.mouseOut(btn);
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(btn.getAttribute('aria-describedby')).toBeNull();
    fireEvent.focusIn(btn);
    expect(screen.getByRole('tooltip')).toBeTruthy();
    fireEvent.focusOut(btn);
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.mouseOver(btn);
    fireEvent.keyDown(document, { key: 'a' });
    expect(screen.getByRole('tooltip')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.mouseOver(screen.getByText('plain'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => { document.dispatchEvent(new Event('mouseover')); });
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('stays hidden when switched off and clears when switched off while open', () => {
    const { rerender } = render(<><TooltipLayer enabled={false} /><button>Save</button></>);
    fireEvent.mouseOver(screen.getByText('Save'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    rerender(<><TooltipLayer enabled /><button>Save</button></>);
    fireEvent.mouseOver(screen.getByText('Save'));
    expect(screen.getByRole('tooltip')).toBeTruthy();
    rerender(<><TooltipLayer enabled={false} /><button>Save</button></>);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('keeps the bubble on screen', () => {
    Object.defineProperty(window, 'innerWidth', { value: 300, configurable: true });
    render(<><TooltipLayer enabled /><button>Save</button></>);
    fireEvent.mouseOver(screen.getByText('Save'));
    expect(screen.getByRole('tooltip').style.left).toBe('8px');
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
  });
});
