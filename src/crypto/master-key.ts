import { readFileSync } from 'node:fs';
import { decryptDpapi } from './dpapi.js';
import { deriveLinuxPeanutsKey } from './linux-crypto.js';

export interface MasterKeys {
  v10: Buffer | null;
  v11: Buffer | null;
  v20: Buffer | null;
}

function parseLocalStateEncryptedKey(localStatePath: string): Buffer {
  const raw = readFileSync(localStatePath, 'utf8');
  const j = JSON.parse(raw) as { os_crypt?: { encrypted_key?: string } };
  const b64 = j?.os_crypt?.encrypted_key;
  if (!b64 || typeof b64 !== 'string') {
    throw new Error('os_crypt.encrypted_key not found in Local State');
  }
  const keyBytes = Buffer.from(b64, 'base64');
  const prefix = Buffer.from('DPAPI');
  if (keyBytes.length <= prefix.length || !keyBytes.subarray(0, prefix.length).equals(prefix)) {
    throw new Error('encrypted_key missing DPAPI prefix');
  }
  return keyBytes.subarray(prefix.length);
}

/**
 * Windows: decrypt `os_crypt.encrypted_key` via DPAPI → master key for v10/v11 GCM paths.
 * v20 (ABE) is not implemented in TS — leave null (Chrome 127+ cookies may stay encrypted).
 */
export async function loadChromiumMasterKeysWindows(localStatePath: string): Promise<MasterKeys> {
  const enc = parseLocalStateEncryptedKey(localStatePath);
  const v10 = await decryptDpapi(enc);
  return { v10, v11: null, v20: null };
}

/** Linux: Chromium kV10Key from PBKDF2("peanuts") — v11 keyring not implemented here. */
export function loadChromiumMasterKeysLinux(): MasterKeys {
  const v10 = deriveLinuxPeanutsKey(Buffer.from('peanuts', 'utf8'));
  return { v10, v11: null, v20: null };
}

/** macOS keychain-derived key not available in TS — returns null keys. */
export function loadChromiumMasterKeysDarwin(): MasterKeys {
  return { v10: null, v11: null, v20: null };
}
