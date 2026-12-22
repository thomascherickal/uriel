import type { KeyWrap } from '../../types';

export interface Session { id: string; email: string; key: CryptoKey; unlock: KeyWrap }

let protectedMode = false;
let current: Session | null = null;
let pending: Promise<unknown> = Promise.resolve();

/** Turned on by the sign-in gate. From then on nothing is read or written unencrypted. */
export const requireSignIn = (on = true) => { protectedMode = on; if (!on) current = null; };
export const isProtected = () => protectedMode;
export const startSession = (session: Session) => { current = session; };
export const signedInEmail = () => current?.email ?? null;

export function activeSession(): Session {
  if (!current) throw new Error('Sign in first: Uriel only stores encrypted data.');
  return current;
}

export function trackWrite<T>(write: Promise<T>): Promise<T> {
  pending = write.catch(() => undefined);
  return write;
}

/** Lets a save that was just started finish, then reloads so the key leaves memory. */
export async function lockAndReload(): Promise<void> {
  window.dispatchEvent(new Event('pagehide'));
  await new Promise((done) => window.setTimeout(done, 300));
  await pending;
  window.location.reload();
}
