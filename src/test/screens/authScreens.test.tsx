import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const cr = vi.hoisted(() => ({ verify: vi.fn(), hash: vi.fn(), save: vi.fn(), accounts: [] as Array<{ email: string; displayName: string }> }));
vi.mock('../../lib/crypto', async (orig) => ({
  ...(await orig<typeof import('../../lib/crypto')>()),
  loadAuthAccounts: () => cr.accounts,
  verifyPassword: cr.verify,
  hashPassword: cr.hash,
  saveAuthAccount: cr.save,
}));
import { AuthScreen } from '../../components/AuthScreen';
import { CreateProfileForm, validateNewProfile } from '../../components/auth/CreateProfileForm';
import { AuthHero } from '../../components/auth/AuthHero';

beforeEach(() => { cr.accounts = []; cr.save.mockReset(); cr.hash.mockResolvedValue({ salt: 's', hash: 'h', iterations: 310000 }); });
const type = (ph: string | RegExp, v: string) => fireEvent.change(screen.getByPlaceholderText(ph), { target: { value: v } });

describe('AuthScreen', () => {
  it('opens on sign-in when profiles exist and rejects unknown emails and wrong passwords', async () => {
    cr.accounts = [{ email: 'owner@uriel.local', displayName: 'Owner' }];
    const onAuth = vi.fn();
    const { container } = render(<AuthScreen theme="dark" onToggleTheme={vi.fn()} onAuthenticated={onAuth} />);
    expect(screen.getByLabelText('Profile Email')).toHaveValue('owner@uriel.local');
    const form = container.querySelector('form')!;
    fireEvent.change(screen.getByLabelText('Profile Email'), { target: { value: 'nobody@x.io' } });
    fireEvent.submit(form);
    expect(await screen.findByRole('alert')).toHaveTextContent(/No local profile/);
    fireEvent.change(screen.getByLabelText('Profile Email'), { target: { value: 'Owner@Uriel.local' } });
    type('Enter your password', 'pw');
    cr.verify.mockResolvedValueOnce(false);
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Incorrect password.'));
    cr.verify.mockResolvedValueOnce(true);
    fireEvent.submit(form);
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(cr.accounts[0], 'pw', false));
  });

  it('opens on create-profile with no profiles and switches tabs', () => {
    render(<AuthScreen theme="light" onToggleTheme={vi.fn()} onAuthenticated={vi.fn()} />);
    expect(screen.getByRole('tab', { name: 'Create Profile' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Sign In' }));
    expect(screen.getByLabelText('Profile Email')).toHaveValue('');
    fireEvent.click(screen.getByRole('tab', { name: 'Create Profile' }));
    expect(screen.getByPlaceholderText('Your Full Name')).toBeInTheDocument();
  });
});

describe('CreateProfileForm', () => {
  it('validates names, length, matching passwords and duplicate emails', () => {
    expect(validateNewProfile(' ', 'a@b.co', 'longenough', 'longenough')).toMatch(/name and email/);
    expect(validateNewProfile('A', ' ', 'longenough', 'longenough')).toMatch(/name and email/);
    expect(validateNewProfile('A', 'a@b.co', 'short', 'short')).toMatch(/at least 8/);
    expect(validateNewProfile('A', 'a@b.co', 'longenough', 'different')).toMatch(/do not match/);
    cr.accounts = [{ email: 'a@b.co', displayName: 'A' }];
    expect(validateNewProfile('A', 'A@B.co ', 'longenough', 'longenough')).toMatch(/already exists/);
    expect(validateNewProfile('A', 'c@d.co', 'longenough', 'longenough')).toBeNull();
  });

  it('shows the first problem, then saves a normalized profile', async () => {
    const onAuth = vi.fn();
    const { container } = render(<CreateProfileForm onAuthenticated={onAuth} />);
    fireEvent.submit(container.querySelector('form')!);
    expect(screen.getByRole('alert')).toHaveTextContent(/name and email/);
    type('Your Full Name', ' Thomas '); type('Your Email', 'T@X.io');
    type(/Create Vault Password/, 'longenough1'); type(/Confirm Vault Password/, 'longenough1');
    fireEvent.submit(container.querySelector('form')!);
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(expect.objectContaining({ email: 't@x.io', displayName: 'Thomas' }), 'longenough1', true));
    expect(cr.save).toHaveBeenCalledWith(expect.not.objectContaining({ tier: expect.anything() }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('AuthHero', () => {
  it('states that Uriel is free and open source in both themes', () => {
    const onToggle = vi.fn();
    const { rerender } = render(<AuthHero theme="dark" onToggleTheme={onToggle} />);
    expect(screen.getByText(/Free and open source · MIT licence/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Toggle light and dark theme/ }));
    expect(onToggle).toHaveBeenCalled();
    rerender(<AuthHero theme="light" onToggleTheme={onToggle} />);
    expect(screen.getByRole('button', { name: /Toggle light and dark theme/ })).toHaveTextContent('Dark');
  });
});
