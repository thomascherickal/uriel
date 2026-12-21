import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppErrorBoundary } from '../../components/common/AppErrorBoundary';
import { BrandCompassIcon } from '../../components/common/BrandCompassIcon';
import { TreeNodeCard } from '../../components/common/TreeNodeCard';

function Boom({ value }: { value: unknown }): never {
  throw value;
}

describe('common components', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders children when no error occurred', () => {
    render(<AppErrorBoundary><p>fine</p></AppErrorBoundary>);
    expect(screen.getByText('fine')).toBeInTheDocument();
  });

  it('shows recovery mode for Error and non-Error throws, and clears cache', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const clear = vi.spyOn(Storage.prototype, 'clear');
    const reload = vi.fn();
    vi.stubGlobal('location', { ...window.location, reload });
    const first = render(<AppErrorBoundary><Boom value={new Error('kaput')} /></AppErrorBoundary>);
    expect(screen.getByText('kaput')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Clear Local Cache/i }));
    expect(clear).toHaveBeenCalled();
    expect(reload).toHaveBeenCalled();
    first.unmount();
    render(<AppErrorBoundary><Boom value="plain string" /></AppErrorBoundary>);
    expect(screen.getByText('plain string')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('switches compass icon by theme and size', () => {
    const { rerender } = render(<BrandCompassIcon theme="dark" />);
    expect(screen.getByAltText(/compass/i)).toHaveAttribute('src', '/icons/icon-dark.svg');
    rerender(<BrandCompassIcon theme="light" size={20} className="x" />);
    expect(screen.getByAltText(/compass/i)).toHaveAttribute('src', '/icons/icon-light.svg');
  });

  it('toggles TreeNodeCard with optional parts', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<TreeNodeCard title="Bare">body</TreeNodeCard>);
    expect(screen.queryByText('body')).toBeNull();
    await user.click(screen.getByRole('button', { name: /Bare/ }));
    expect(screen.getByText('body')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Bare/ }));
    expect(screen.queryByText('body')).toBeNull();
    unmount();
    render(
      <TreeNodeCard title="Full" subtitle="sub" badge="3" badgeTone="brass" level={2}
        defaultOpen icon={<i>ic</i>} actions={<b>act</b>}>open body</TreeNodeCard>,
    );
    expect(screen.getByText('open body')).toBeInTheDocument();
    expect(screen.getByText('3')).toHaveClass('pill-brass');
  });
});
