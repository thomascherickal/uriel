import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';

const cr = vi.hoisted(() => ({ verify: vi.fn(), hash: vi.fn(), accounts: [] as Array<{ email: string }> }));
vi.mock('../../lib/crypto', async (orig) => ({
  ...(await orig<typeof import('../../lib/crypto')>()),
  loadAuthAccounts: () => cr.accounts,
  verifyPassword: cr.verify,
  hashPassword: cr.hash,
  saveAuthAccount: vi.fn(),
}));
import { PaywallLogin } from '../../components/PaywallLogin';
import { PaywallActivateForm } from '../../components/auth/PaywallActivateForm';
import { PaywallHero } from '../../components/auth/PaywallHero';

const pp = createThomasDefaultState().paypalConfig;
beforeEach(() => { cr.accounts = []; cr.hash.mockResolvedValue({ salt: 's', hash: 'h', iterations: 310000 }); });
afterEach(() => vi.unstubAllEnvs());
const type = (ph: string | RegExp, v: string) => fireEvent.change(screen.getByPlaceholderText(ph), { target: { value: v } });

describe('PaywallLogin', () => {
  it('rejects unknown emails and wrong passwords, then unlocks', async () => {
    const onAuth = vi.fn();
    const { container } = render(<PaywallLogin theme="dark" onToggleTheme={vi.fn()} paypalConfig={pp} onAuthenticated={onAuth} />);
    const form = container.querySelector('form')!;
    fireEvent.submit(form);
    expect(await screen.findByRole('alert')).toHaveTextContent(/No licensed account/);
    cr.accounts = [{ email: 'owner@uriel.local' }];
    cr.verify.mockResolvedValueOnce(false);
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Incorrect password.'));
    cr.verify.mockResolvedValueOnce(true);
    fireEvent.submit(form);
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(cr.accounts[0], expect.any(String), false));
  });

  it('offers creator access only in development', () => {
    vi.stubEnv('MODE', 'development');
    const onAuth = vi.fn();
    render(<PaywallLogin theme="light" onToggleTheme={vi.fn()} paypalConfig={pp} onAuthenticated={onAuth} />);
    fireEvent.click(screen.getByText(/Creator Full Access/));
    expect(onAuth).toHaveBeenCalledWith(expect.any(Object), 'dev-creator-session', false);
  });

  it('switches tabs and edits the login fields', () => {
    render(<PaywallLogin theme="dark" onToggleTheme={vi.fn()} paypalConfig={pp} onAuthenticated={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Account Email'), { target: { value: 'a@b.co' } });
    type('Enter your password', 'pw');
    expect(screen.getByLabelText('Vault Password')).toHaveValue('pw');
    fireEvent.click(screen.getByRole('tab', { name: /PayPal Unlock/ }));
    expect(screen.getByRole('tab', { name: /PayPal Unlock/ })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: /Licensed Sign In/ }));
    expect(screen.getByLabelText('Account Email')).toBeInTheDocument();
  });
});

describe('PaywallActivateForm', () => {
  it('validates name, password and licence before activating', async () => {
    const onAuth = vi.fn();
    const { container } = render(<PaywallActivateForm paypalConfig={{ ...pp, lifetimePriceUsd: undefined }} onAuthenticated={onAuth} />);
    const submit = () => fireEvent.submit(container.querySelector('form')!);
    expect(screen.getByText(/Permanent — \$250/)).toBeInTheDocument();
    submit(); expect(screen.getByRole('alert')).toHaveTextContent(/name and email/);
    type('Your Full Name', 'Thomas'); type('Your Email', 'T@X.io'); type(/Create Vault Password/, 'short');
    submit(); expect(screen.getByRole('alert')).toHaveTextContent(/at least 8/);
    fireEvent.click(screen.getByText('Start 30-Day Demo'));
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 8/);
    type(/Create Vault Password/, 'longenough1'); type('DS-PRO-XXXX-XXXX', 'bad');
    submit(); expect(screen.getByRole('alert')).toHaveTextContent(/Invalid license key/);
    fireEvent.click(screen.getByRole('button', { name: /Demo Key/ }));
    for (const plan of [/Monthly/, /Permanent/, /Annual/]) fireEvent.click(screen.getByText(plan));
    submit();
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(expect.objectContaining({ email: 't@x.io' }), 'longenough1', true));
  });

  it('starts a trial only with a name, email and long password', async () => {
    const onAuth = vi.fn();
    render(<PaywallActivateForm paypalConfig={pp} onAuthenticated={onAuth} />);
    fireEvent.click(screen.getByText('Start 30-Day Demo'));
    expect(screen.getByRole('alert')).toHaveTextContent(/name and email/);
    type('Your Full Name', 'A'); type('Your Email', 'a@b.co'); type(/Create Vault Password/, 'longenough1');
    fireEvent.click(screen.getByText('Start 30-Day Demo'));
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(expect.objectContaining({ tier: 'trial' }), 'longenough1', true));
  });
});

describe('PaywallHero', () => {
  it('falls back to the $250 lifetime price', () => {
    render(<PaywallHero theme="light" paypalConfig={{ ...pp, lifetimePriceUsd: undefined }} onToggleTheme={vi.fn()} />);
    expect(screen.getByText(/\$250 lifetime/)).toBeInTheDocument();
  });
});
