/** Decrypt Windows DPAPI blob (Go `crypto.DecryptDPAPI` / `CryptUnprotectData`). */
export async function decryptDpapi(ciphertext: Uint8Array): Promise<Buffer> {
  if (process.platform !== 'win32') {
    throw new Error('DPAPI is only available on Windows');
  }
  const { Dpapi } = await import('@primno/dpapi');
  const out = Dpapi.unprotectData(Buffer.from(ciphertext), null, 'CurrentUser');
  return Buffer.from(out);
}
