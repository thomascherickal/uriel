import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';

describe('E2E User Journey — Full App Lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }));
  });

  it('opens past the splash, navigates hierarchical sidebar, runs Cmd+K capture, toggles theme, and returns to the splash', async () => {
    const user = userEvent.setup();
    const iconLink = document.createElement('link');
    iconLink.rel = 'icon';
    iconLink.href = '/icons/icon.svg';
    document.head.appendChild(iconLink);

    render(<App />);
    expect(screen.queryByLabelText(/password/i)).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Open Uriel' }));

    expect(await screen.findByRole('heading', { name: /6-Phase Setup/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    await user.click(screen.getByRole('button', { name: /Sleep Timer/i }));
    expect(screen.getByText(/Sleep Timer & Gentle Reminders/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    await user.click(screen.getByRole('button', { name: /Daily Scheduler/i }));
    expect(screen.getByText(/Daily Check-In \(10:00 AM\) & Review \(4:00 PM\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Open Command Palette/i }));
    await user.click(screen.getByRole('button', { name: /\+150 skips/i }));
    await user.click(screen.getByRole('button', { name: /^Run$/i }));
    // A new vault has no skipping habit, and Uriel now says so instead of claiming it logged.
    expect(screen.getByText(/No jump-rope habit found/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Toggle theme/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(iconLink.getAttribute('href')).toBe('/icons/icon.svg');
    await user.click(screen.getByRole('button', { name: /Toggle theme/i }));
    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    await user.click(screen.getByRole('button', { name: /Show Splash Screen/i }));
    expect(screen.getByAltText(/dawn sky/i)).toBeInTheDocument();
    iconLink.remove();
  }, 15_000);
});
