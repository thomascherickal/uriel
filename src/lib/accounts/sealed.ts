import type { PlainVaultEnvelope, SealedVaultEnvelope, SupervisorState, VaultEnvelope } from '../../types';
import { decryptText, encryptText, importDataKey, unwrapKey } from './keys';
import { activeSession, isProtected } from './session';

export async function seal(envelope: PlainVaultEnvelope): Promise<SealedVaultEnvelope> {
  const { key, unlock } = activeSession();
  return { format: 'URIEL-VAULT-V3', savedAt: envelope.savedAt, ownerEmail: '', unlock, ...(await encryptText(key, JSON.stringify(envelope.state))) };
}

/** Anything leaving the app for a file or a Gist is encrypted once sign-in is on. */
export async function sealIfProtected(envelope: VaultEnvelope): Promise<VaultEnvelope> {
  return isProtected() && envelope.format === 'URIEL-VAULT-V2' ? seal(envelope) : envelope;
}

/** Opens with the signed-in user's key; a copy from another device may need that device's PIN. */
export async function unseal(envelope: SealedVaultEnvelope): Promise<SupervisorState> {
  const read = async (key: CryptoKey) => JSON.parse(await decryptText(key, envelope.iv, envelope.ciphertext)) as SupervisorState;
  try {
    return await read(activeSession().key);
  } catch {
    const pin = window.prompt('This file was encrypted on another device. Enter the PIN used there.');
    if (!pin) throw new Error('A PIN is needed to open that file.');
    try {
      return await read(await importDataKey(await unwrapKey(envelope.unlock, pin)));
    } catch {
      throw new Error('That PIN did not open the file.');
    }
  }
}
