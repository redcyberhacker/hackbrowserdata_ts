export type CipherVersion = 'v10' | 'v11' | 'v12' | 'v20' | 'dpapi';

const PREFIX_LEN = 3;

export function detectVersion(ciphertext: Uint8Array | Buffer): CipherVersion {
  if (ciphertext.length < PREFIX_LEN) {
    return 'dpapi';
  }
  const prefix = Buffer.from(ciphertext.subarray(0, PREFIX_LEN)).toString('ascii');
  switch (prefix) {
    case 'v10':
      return 'v10';
    case 'v11':
      return 'v11';
    case 'v12':
      return 'v12';
    case 'v20':
      return 'v20';
    default:
      return 'dpapi';
  }
}

export function stripVersionPrefix(ciphertext: Uint8Array): Uint8Array {
  const v = detectVersion(ciphertext);
  if (v === 'v10' || v === 'v11' || v === 'v12' || v === 'v20') {
    return ciphertext.subarray(PREFIX_LEN);
  }
  return ciphertext;
}
