import type { AccountFile } from '../../types';
import { importDataKey, newDataKeyBytes, newRecoveryCode, normalizeCode, unwrapKey, userId, wrapKey } from './keys';
import { startSession } from './session';
import { readUserFile, writeUserFile } from './userFiles';

export const PIN_PATTERN = /^\d{4}$/;

function checkPin(pin: string) {
  if (!PIN_PATTERN.test(pin)) throw new Error('Choose a PIN of exactly 4 digits.');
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

async function saveAccount(id: string, email: string, raw: Uint8Array, pin: string) {
  const recoveryCode = newRecoveryCode();
  const account: AccountFile = { format: 'URIEL-ACCOUNT-V1', pin: await wrapKey(raw, pin), recovery: await wrapKey(raw, normalizeCode(recoveryCode)) };
  await writeUserFile(id, 'account.json', JSON.stringify(account));
  await open(id, email, raw, account);
  return recoveryCode;
}

/** Creates a user's folder and signs them in. Returns the recovery code, which is shown once. */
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

/** Sets a new PIN with the recovery code. Data is kept, and a new recovery code replaces the old. */
export async function resetPin(email: string, code: string, pin: string): Promise<string> {
  checkPin(pin);
  const { id, account } = await readAccount(email);
  const raw = await unwrapKey(account.recovery, normalizeCode(code)).catch(() => { throw new Error('That recovery code does not match.'); });
  return saveAccount(id, email, raw, pin);
}
