import { createDecipheriv } from 'node:crypto';

const GCM_NONCE_SIZE = 12;
const PREFIX_LEN = 3;

/** Windows Chromium v10 / v20: AES-GCM after version prefix (matches Go `DecryptChromium` / `DecryptChromiumV20`). */
export function decryptChromiumAesGcm(key: Buffer, ciphertext: Uint8Array): Buffer {
  if (ciphertext.length < PREFIX_LEN + GCM_NONCE_SIZE) {
    throw new Error('ciphertext too short for GCM');
  }
  const nonce = Buffer.from(ciphertext.subarray(PREFIX_LEN, PREFIX_LEN + GCM_NONCE_SIZE));
  const payload = Buffer.from(ciphertext.subarray(PREFIX_LEN + GCM_NONCE_SIZE));
  const algo = key.length >= 32 ? 'aes-256-gcm' : 'aes-128-gcm';
  const k = key.length >= 32 ? key.subarray(0, 32) : key.subarray(0, 16);
  const decipher = createDecipheriv(algo, k, nonce, { authTagLength: 16 });
  return Buffer.concat([decipher.update(payload), decipher.final()]);
}
