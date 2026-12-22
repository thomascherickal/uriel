import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { AuthGate } from '../../components/auth/AuthGate';
import { AuthForm, COOL_DOWN_MS } from '../../components/auth/AuthForm';
import { createAccount } from '../../lib/accounts/accounts';
import { isProtected, requireSignIn } from '../../lib/accounts/session';
import * as migrate from '../../lib/accounts/migrate';
import { VaultReloadModal } from '../../components/VaultReloadModal';
import { resetDevice, useFakeDevice } from './memory';

afterEach(() => { vi.useRealTimers(); resetDevice(); });
const type = (label: RegExp | string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const slow = { timeout: 8000 };

async function wrongPin() {
  type('PIN', '0000');
  await act(async () => { fireEvent.submit(screen.getByRole('form')); });
  await vi.waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
}

describe('sign-in screens', () => {
  it('sets up the first user, shows the reset PIN, then the app', async () => {
    useFakeDevice();
    vi.spyOn(migrate, 'migratePlainData').mockRejectedValue(new Error('kept old data'));
    render(<AuthGate><p>the app</p></AuthGate>);
    await screen.findByRole('form', { name: 'Set up your PIN' });
    expect(isProtected()).toBe(true);
    type('Email', 'a@b.co'); type('New 8-digit PIN', '1234a567'); type('Repeat PIN', '11111111');
    press('Set up your PIN');
    expect(await screen.findByRole('alert')).toHaveTextContent('do not match');
    type('New 8-digit PIN', '12345678'); type('Repeat PIN', '12345678');
    press('Set up your PIN');
    expect(await screen.findByText('Your secret reset PIN', {}, slow)).toBeInTheDocument();
    press('I have written it down');
    expect(screen.getByText('the app')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('kept old data');
  }, 20_000);
  it('signs an existing user in, and offers reset and new user', async () => {
    useFakeDevice();
    await createAccount('a@b.co', '12345678');
    requireSignIn(false);
    render(<AuthGate><p>the app</p></AuthGate>);
    await screen.findByRole('form', { name: 'Sign in' });
    press('Forgot PIN?');
    type('Email', 'a@b.co'); type('Secret reset PIN', '00000000'); type('New 8-digit PIN', '11111111'); type('Repeat PIN', '11111111');
    press('Reset your PIN');
    expect(await screen.findByRole('alert', {}, slow)).toHaveTextContent('does not match');
    press('Back to sign in'); press('Add another user'); press('Back to sign in');
    type('Email', 'a@b.co'); type('PIN', '12345678');
    press('Sign in');
    expect(await screen.findByText('the app', {}, slow)).toBeInTheDocument();
  }, 20_000);
  it('pauses after five wrong tries', async () => {
    useFakeDevice();
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    render(<AuthForm mode="login" onMode={vi.fn()} onDone={vi.fn()} />);
    type('Email', 'none@b.co');
    await [1, 2, 3, 4, 5].reduce(async (before) => { await before; await wrongPin(); }, Promise.resolve());
    expect(screen.getByRole('alert')).toHaveTextContent('Too many tries');
    expect(screen.getByRole('button', { name: 'Please wait...' })).toBeDisabled();
    act(() => { vi.advanceTimersByTime(COOL_DOWN_MS); });
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  });
  it('words the reload prompt for encrypted data', () => {
    requireSignIn();
    const n = vi.fn();
    render(<VaultReloadModal ownerEmail="a@b.co" hasStoreVaultFile hasIndexedDbSnapshot={false} savedAt={null} busy={false} error={null} onApproveStoreVault={n} onApproveIndexedDb={n} onApproveDiskFile={n} onDeclineStartFresh={n} />);
    expect(screen.getByText('Your Encrypted Data')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reload My Saved Data/ })).toBeInTheDocument();
  });
});
