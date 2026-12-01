import type { AuthRecord, EncryptedVaultEnvelope, SupervisorState } from '../types';
import { parseVaultEnvelope } from './vaultStore';

const PBKDF2_ITERATIONS = 310000;
const DB_NAME = 'digital-supervisor-vault-db';
const STORE_NAME = 'vaults';
const AUTH_STORAGE_KEY = 'ds_auth_accounts_v1';

// Pre-configured Owner account with salted PBKDF2-SHA256 hash (no plaintext password stored).
export const DEFAULT_OWNER_AUTH: AuthRecord = {
  email: 'thomascherickal@gmail.com',
  displayName: 'Thomas Cherickal',
  tier: 'owner',
  licenseKey: 'DS-OWNER-2026-PRO',
  salt: '5UaXIii7kB0WRAhA4KPsqg==',
  hash: 'F2Qh4RNCQJ1neDhVkEqo0Jqo97eYCoXBSWm2ps7Y6P4=',
  iterations: 310000,
  createdAt: '2026-12-01T00:00:00.000Z',
};

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function hashPassword(
  password: string,
  saltB64?: string,
  iterations = PBKDF2_ITERATIONS
): Promise<{ salt: string; hash: string; iterations: number }> {
  const saltBytes = saltB64
    ? fromBase64(saltB64)
    : crypto.getRandomValues(new Uint8Array(16));
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return {
    salt: toBase64(saltBytes),
    hash: toBase64(new Uint8Array(bits)),
    iterations,
  };
}

export async function verifyPassword(
  password: string,
  record: AuthRecord
): Promise<boolean> {
  const derived = await hashPassword(password, record.salt, record.iterations);
  return timingSafeEqual(fromBase64(derived.hash), fromBase64(record.hash));
}

async function deriveAesKey(
  password: string,
  saltBytes: Uint8Array,
  iterations: number
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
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
  const saltBytes = fromBase64(envelope.salt);
  const ivBytes = fromBase64(envelope.iv);
  const cipherBytes = fromBase64(envelope.ciphertext);
  const key = await deriveAesKey(password, saltBytes, envelope.iterations);
  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBytes as BufferSource },
    key,
    cipherBytes as BufferSource
  );
  const json = new TextDecoder().decode(plainBuffer);
  return JSON.parse(json) as SupervisorState;
}

// License key validator for PayPal-purchased Pro / Enterprise tiers.
// Accepts DS-PRO-XXXX-XXXX, DS-ENT-XXXX-XXXX, or valid checksum format.
export function validateLicenseKey(key: string): {
  valid: boolean;
  tier: 'pro' | 'enterprise';
} {
  const normalized = key.trim().toUpperCase();
  if (/^DS-PRO-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized)) {
    return { valid: true, tier: 'pro' };
  }
  if (/^DS-ENT-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized)) {
    return { valid: true, tier: 'enterprise' };
  }
  return { valid: false, tier: 'pro' };
}

export function generatePayPalLicenseKey(tier: 'pro' | 'enterprise' = 'pro'): string {
  const prefix = tier === 'enterprise' ? 'DS-ENT' : 'DS-PRO';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(4)))
      .map((b) => chars[b % chars.length])
      .join('');
  return `${prefix}-${block()}-${block()}`;
}

// Local auth registry (stores ONLY salted PBKDF2 hashes, never plaintext).
export function loadAuthAccounts(): AuthRecord[] {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return [DEFAULT_OWNER_AUTH];
    const parsed = JSON.parse(raw) as AuthRecord[];
    const hasOwner = parsed.some(
      (a) => a.email.toLowerCase() === DEFAULT_OWNER_AUTH.email.toLowerCase()
    );
    return hasOwner ? parsed : [DEFAULT_OWNER_AUTH, ...parsed];
  } catch {
    return [DEFAULT_OWNER_AUTH];
  }
}

export function saveAuthAccount(record: AuthRecord): AuthRecord[] {
  const accounts = loadAuthAccounts();
  const idx = accounts.findIndex(
    (a) => a.email.toLowerCase() === record.email.toLowerCase()
  );
  const updated =
    idx >= 0
      ? accounts.map((a, i) => (i === idx ? record : a))
      : [...accounts, record];
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

// IndexedDB encrypted vault storage
function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveEncryptedVaultToIndexedDB(
  email: string,
  envelope: EncryptedVaultEnvelope
): Promise<void> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(envelope, email.toLowerCase());
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadEncryptedVaultFromIndexedDB(
  email: string
): Promise<EncryptedVaultEnvelope | null> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(email.toLowerCase());
    req.onsuccess = () =>
      resolve((req.result as EncryptedVaultEnvelope | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function clearEncryptedVaultFromIndexedDB(email: string): Promise<void> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(email.toLowerCase());
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Disk export/import via File System Access API with mobile-safe download/file-picker fallback
export async function saveVaultToDisk(
  envelope: EncryptedVaultEnvelope,
  suggestedName = 'digital-supervisor-vault.dsv'
): Promise<{ method: 'fs-access' | 'download'; fileName: string }> {
  const serialized = JSON.stringify(envelope, null, 2);
  const win = window as unknown as {
    showSaveFilePicker?: (opts: unknown) => Promise<{
      name: string;
      createWritable: () => Promise<{
        write: (data: string) => Promise<void>;
        close: () => Promise<void>;
      }>;
    }>;
  };

  if (typeof win.showSaveFilePicker === 'function') {
    const handle = await win.showSaveFilePicker({
      suggestedName,
      types: [
        {
          description: 'Digital Supervisor Encrypted Vault (.dsv)',
          accept: { 'application/json': ['.dsv'] },
        },
      ],
    });
    const writable = await handle.createWritable();
    await writable.write(serialized);
    await writable.close();
    return { method: 'fs-access', fileName: handle.name };
  }

  const blob = new Blob([serialized], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return { method: 'download', fileName: suggestedName };
}

export async function loadVaultFromDisk(): Promise<EncryptedVaultEnvelope> {
  const win = window as unknown as {
    showOpenFilePicker?: (opts: unknown) => Promise<
      Array<{
        getFile: () => Promise<File>;
      }>
    >;
  };

  if (typeof win.showOpenFilePicker === 'function') {
    const [handle] = await win.showOpenFilePicker({
      multiple: false,
      types: [
        {
          description: 'Digital Supervisor Encrypted Vault (.dsv)',
          accept: { 'application/json': ['.dsv', '.json'] },
        },
      ],
    });
    const file = await handle.getFile();
    const text = await file.text();
    return parseVaultEnvelope(text);
  }

  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.dsv,.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        reject(new Error('No file selected.'));
        return;
      }
      try {
        const text = await file.text();
        resolve(parseVaultEnvelope(text));
      } catch (err) {
        reject(err);
      }
    };
    input.click();
  });
}
