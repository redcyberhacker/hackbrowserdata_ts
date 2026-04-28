import type { MasterKeys } from './master-key.js';
import { detectVersion } from './cipher-version.js';
import { decryptDpapi } from './dpapi.js';
import { decryptChromiumAesGcm } from './windows-gcm.js';
import { decryptChromiumAesCbcWithEmptyFallback } from './linux-crypto.js';

/**
 * Decrypt Chromium `password_value` / cookie `encrypted_value` (Go `decryptValue`).
 * Missing tier keys yield empty buffer (best-effort).
 */
export async function decryptValue(keys: MasterKeys, ciphertext: Uint8Array | Buffer): Promise<Buffer> {
  if (ciphertext.length === 0) {
    return Buffer.alloc(0);
  }
  const ct = Buffer.isBuffer(ciphertext) ? ciphertext : Buffer.from(ciphertext);
  const ver = detectVersion(ct);

  try {
    switch (ver) {
      case 'dpapi':
        return await decryptDpapi(ct);
      case 'v10':
        if (!keys.v10) {
          return Buffer.alloc(0);
        }
        if (process.platform === 'win32') {
          return decryptChromiumAesGcm(keys.v10, ct);
        }
        return decryptChromiumAesCbcWithEmptyFallback(keys.v10, ct);
      case 'v11':
        if (!keys.v11) {
          return Buffer.alloc(0);
        }
        return decryptChromiumAesCbcWithEmptyFallback(keys.v11, ct);
      case 'v20':
        if (!keys.v20) {
          return Buffer.alloc(0);
        }
        return decryptChromiumAesGcm(keys.v20, ct);
      case 'v12':
        return Buffer.alloc(0);
      default:
        return Buffer.alloc(0);
    }
  } catch {
    return Buffer.alloc(0);
  }
}
