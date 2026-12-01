import type { EncryptedVaultEnvelope, SupervisorState } from '../../types';
import { fromBase64, PBKDF2_ITERATIONS, toBase64 } from './encoding';

async function deriveAesKey(
  password: string,
  saltBytes: Uint8Array,
  iterations: number
): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes as BufferSource, iterations, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVault(
  state: SupervisorState,
  password: string,
  ownerEmail: string
): Promise<EncryptedVaultEnvelope> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const ivBytes = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(password, saltBytes, PBKDF2_ITERATIONS);
  const plaintext = new TextEncoder().encode(JSON.stringify(state));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: ivBytes as BufferSource },
    key,
    plaintext
  );
  return {
    format: 'DSV-VAULT-V1',
    salt: toBase64(saltBytes),
    iv: toBase64(ivBytes),
    iterations: PBKDF2_ITERATIONS,
    ciphertext: toBase64(new Uint8Array(cipherBuffer)),
    savedAt: new Date().toISOString(),
    ownerEmail,
  };
}

export async function decryptVault(
  envelope: EncryptedVaultEnvelope,
  password: string
): Promise<SupervisorState> {
  if (envelope.format !== 'DSV-VAULT-V1') {
    throw new Error('Unsupported vault format.');
  }
  const key = await deriveAesKey(password, fromBase64(envelope.salt), envelope.iterations);
  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(envelope.iv) as BufferSource },
    key,
    fromBase64(envelope.ciphertext) as BufferSource
  );
  return JSON.parse(new TextDecoder().decode(plainBuffer)) as SupervisorState;
}
