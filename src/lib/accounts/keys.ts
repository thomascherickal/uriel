import type { KeyWrap } from '../../types';
import { fromBase64, PBKDF2_ITERATIONS, toBase64 } from '../crypto/encoding';

const bytes = (length: number) => crypto.getRandomValues(new Uint8Array(length));
const gcm = (iv: Uint8Array) => ({ name: 'AES-GCM', iv: iv as BufferSource });

export const newDataKeyBytes = () => bytes(32);

export const importDataKey = (raw: Uint8Array) =>
  crypto.subtle.importKey('raw', raw as BufferSource, 'AES-GCM', false, ['encrypt', 'decrypt']);

async function secretKey(secret: string, salt: Uint8Array, iterations: number) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

export async function wrapKey(raw: Uint8Array, secret: string): Promise<KeyWrap> {
  const salt = bytes(16);
  const iv = bytes(12);
  const key = await secretKey(secret, salt, PBKDF2_ITERATIONS);
  const data = await crypto.subtle.encrypt(gcm(iv), key, raw as BufferSource);
  return { salt: toBase64(salt), iv: toBase64(iv), data: toBase64(new Uint8Array(data)), iterations: PBKDF2_ITERATIONS };
}

/** Rejects when the PIN or recovery code is wrong. */
export async function unwrapKey(wrap: KeyWrap, secret: string): Promise<Uint8Array> {
  const key = await secretKey(secret, fromBase64(wrap.salt), wrap.iterations);
  return new Uint8Array(await crypto.subtle.decrypt(gcm(fromBase64(wrap.iv)), key, fromBase64(wrap.data) as BufferSource));
}

export async function encryptText(key: CryptoKey, text: string) {
  const iv = bytes(12);
  const data = await crypto.subtle.encrypt(gcm(iv), key, new TextEncoder().encode(text));
  return { iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(data)) };
}

export async function decryptText(key: CryptoKey, iv: string, ciphertext: string): Promise<string> {
  const plain = await crypto.subtle.decrypt(gcm(fromBase64(iv)), key, fromBase64(ciphertext) as BufferSource);
  return new TextDecoder().decode(plain);
}

/** Folder name for a user: a hash, so the email is not readable on disk. */
export async function userId(email: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email.trim().toLowerCase()));
  return Array.from(new Uint8Array(digest).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** 16 characters from 32, shown in groups of four (80 random bits). */
export function newRecoveryCode(): string {
  const chars = Array.from(bytes(16), (b) => CODE_ALPHABET[b % 32]).join('');
  return chars.match(/.{4}/g)!.join('-');
}

export const normalizeCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');
