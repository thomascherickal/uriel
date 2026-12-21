import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import { RouterHost, exerciseAll } from './exerciser';

describe('App shell, wizard and auth sweeps', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }));
    vi.stubGlobal('confirm', () => true);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('walks every wizard phase repeatedly', () => {
    const { container } = render(<RouterHost screen="wizard" />);
    exerciseAll(container, 5);
    expect(container.isConnected).toBe(true);
  }, 120_000);

  it('exercises login screen inputs and tabs', () => {
    const { container } = render(<App />);
    exerciseAll(container, 2);
    expect(container.isConnected).toBe(true);
  });

  it('activates an account then sweeps the whole shell', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await user.click(screen.getByRole('tab', { name: /PayPal Unlock & Setup/i }));
    await user.type(screen.getByPlaceholderText(/Your Full Name/i), 'Sweep Pilot');
    await user.type(screen.getByPlaceholderText(/Your Email/i), 'sweep@example.com');
    await user.type(screen.getByPlaceholderText(/Create Vault Password/i), 'StrongVaultPass#2026');
    await user.click(screen.getByRole('button', { name: /Demo Key/i }));
    await user.click(screen.getByRole('button', { name: /Activate & Launch Setup/i }));
    await screen.findByRole('heading', { name: /6-Phase Setup/i });
    exerciseAll(container, 3);
    expect(container.isConnected).toBe(true);
  }, 30_000);
});
