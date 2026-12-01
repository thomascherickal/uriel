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

  it('activates account, navigates hierarchical sidebar, runs Cmd+K capture, toggles theme, and locks vault', async () => {
    const user = userEvent.setup();
    const iconLink = document.createElement('link');
    iconLink.rel = 'icon';
    iconLink.href = '/icons/icon-dark.svg';
    document.head.appendChild(iconLink);

    render(<App />);
    await user.click(screen.getByRole('tab', { name: /PayPal Unlock & Setup/i }));
    await user.type(screen.getByPlaceholderText(/Your Full Name/i), 'E2E Pilot');
    await user.type(screen.getByPlaceholderText(/Your Email/i), 'pilot@example.com');
    await user.type(screen.getByPlaceholderText(/Create Vault Password/i), 'StrongVaultPass#2026');
    await user.click(screen.getByRole('button', { name: /Demo Key/i }));
    await user.click(screen.getByRole('button', { name: /Activate & Launch Setup/i }));

    expect(await screen.findByRole('heading', { name: /6-Phase Setup/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Sleep Timer/i }));
    expect(screen.getByText(/Sleep Timer & Gentle Reminders/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Daily Scheduler/i }));
    expect(screen.getByText(/Daily Check-In \(10:00 AM\) & Review \(4:00 PM\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Open Command Palette/i }));
    await user.click(screen.getByRole('button', { name: /\+150 skips/i }));
    await user.click(screen.getByRole('button', { name: /^Run$/i }));
    expect(screen.getByText(/Logged \+150/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Toggle theme/i }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(iconLink.getAttribute('href')).toBe('/icons/icon-light.svg');

    await user.click(screen.getByRole('button', { name: /Lock Vault/i }));
    expect(screen.getByRole('heading', { name: /Unlock Encrypted Vault/i })).toBeInTheDocument();
    iconLink.remove();
  }, 15_000);
});
