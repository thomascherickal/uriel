import type { AccountFile } from '../../types';
import { importDataKey, newDataKeyBytes, newResetPin, unwrapKey, userId, wrapKey } from './keys';
import { startSession } from './session';
import { listUsers, readUserFile, writeUserFile } from './userFiles';

export const PIN_PATTERN = /^\d{8}$/;

function checkPin(pin: string) {
  if (!PIN_PATTERN.test(pin)) throw new Error('Choose a PIN of exactly 8 digits.');
}

async function open(id: string, email: string, raw: Uint8Array, account: AccountFile) {
  startSession({ id, email: email.trim(), key: await importDataKey(raw), unlock: account.pin });
}

async function readAccount(email: string): Promise<{ id: string; account: AccountFile }> {
  const id = await userId(email);
  const text = await readUserFile(id, 'account.json');
  if (!text) throw new Error('No user with that email on this device.');
  return { id, account: JSON.parse(text) as AccountFile };
}

/** True when the candidate already resets another user on this device. */
async function usedByAnother(id: string, candidate: string): Promise<boolean> {
  const others = (await listUsers()).filter((other) => other !== id);
  const opens = others.map(async (other) => {
    const text = await readUserFile(other, 'account.json');
    return Boolean(text) && unwrapKey((JSON.parse(text!) as AccountFile).recovery, candidate).then(() => true, () => false);
  });
  return (await Promise.all(opens)).includes(true);
}

/** A random reset PIN that differs from the login PIN and from every other user's. */
async function uniqueResetPin(id: string, pin: string): Promise<string> {
  const candidate = newResetPin();
  return candidate === pin || (await usedByAnother(id, candidate)) ? uniqueResetPin(id, pin) : candidate;
}

async function saveAccount(id: string, email: string, raw: Uint8Array, pin: string) {
  const resetCode = await uniqueResetPin(id, pin);
  const account: AccountFile = { format: 'URIEL-ACCOUNT-V1', pin: await wrapKey(raw, pin), recovery: await wrapKey(raw, resetCode) };
  await writeUserFile(id, 'account.json', JSON.stringify(account));
  await open(id, email, raw, account);
  return resetCode;
}

/** Creates a user's folder and signs them in. Returns the secret reset PIN, which is shown once. */
export async function createAccount(email: string, pin: string): Promise<string> {
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) throw new Error('Enter a valid email address.');
  checkPin(pin);
  const id = await userId(email);
  if (await readUserFile(id, 'account.json')) throw new Error('That email already has a PIN on this device.');
  return saveAccount(id, email, newDataKeyBytes(), pin);
}

export async function signIn(email: string, pin: string): Promise<void> {
  const { id, account } = await readAccount(email);
  const raw = await unwrapKey(account.pin, pin).catch(() => { throw new Error('Wrong PIN.'); });
  await open(id, email, raw, account);
}

/** Sets a new PIN with the secret reset PIN. Data is kept, and a new reset PIN replaces the old. */
export async function resetPin(email: string, code: string, pin: string): Promise<string> {
  checkPin(pin);
  const { id, account } = await readAccount(email);
  const raw = await unwrapKey(account.recovery, code.replace(/\D/g, '')).catch(() => { throw new Error('That reset PIN does not match.'); });
  return saveAccount(id, email, raw, pin);
}
