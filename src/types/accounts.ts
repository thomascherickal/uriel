/** The data key, encrypted under a key derived from a PIN or a recovery code. */
export interface KeyWrap {
  salt: string;
  iv: string;
  data: string;
  iterations: number;
}

/** users/<id>/account.json. Holds no name, email or content in readable form. */
export interface AccountFile {
  format: 'URIEL-ACCOUNT-V1';
  pin: KeyWrap;
  recovery: KeyWrap;
}

/** An encrypted vault. `unlock` lets another device open a copy with the same PIN. */
export interface SealedVaultEnvelope {
  format: 'URIEL-VAULT-V3';
  savedAt: string;
  ownerEmail: '';
  unlock: KeyWrap;
  iv: string;
  ciphertext: string;
}
