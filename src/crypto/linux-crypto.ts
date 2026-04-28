import { createDecipheriv, pbkdf2Sync } from 'node:crypto';

const GCM_NONCE_SIZE = 12;
const IV = Buffer.alloc(16, 0x20);

/** Linux/macOS Chromium v10/v11: AES-128-CBC, IV = 16×0x20 (matches Go `crypto_linux.go` / `crypto_darwin.go`). */
export function decryptChromiumAesCbc(key: Buffer, ciphertext: Uint8Array): Buffer {
  if (ciphertext.length < 3 + 16) {
    throw new Error('ciphertext too short for CBC');
  }
  const payload = Buffer.from(ciphertext.subarray(3));
  const decipher = createDecipheriv('aes-128-cbc', key.subarray(0, 16), IV);
  decipher.setAutoPadding(true);
  return Buffer.concat([decipher.update(payload), decipher.final()]);
}

/** kEmptyKey fallback for Linux crbug.com/40055416 (Go `kEmptyKey` in crypto_linux.go). */
export function decryptChromiumAesCbcWithEmptyFallback(key: Buffer, ciphertext: Uint8Array): Buffer {
  try {
    return decryptChromiumAesCbc(key, ciphertext);
  } catch {
    const emptyKey = deriveLinuxPeanutsKey(Buffer.from(''));
    try {
      return decryptChromiumAesCbc(emptyKey, ciphertext);
    } catch {
      throw new Error('AES-CBC decrypt failed');
    }
  }
}

export function deriveLinuxPeanutsKey(password: Buffer): Buffer {
  return Buffer.from(pbkdf2Sync(password, Buffer.from('saltysalt'), 1, 16, 'sha1'));
}
