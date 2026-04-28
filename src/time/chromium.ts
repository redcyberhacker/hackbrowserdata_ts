/** Chromium base::Time: microseconds since 1601-01-01 UTC → Unix Date (matches Go `timeEpoch`). */
const CHROMIUM_EPOCH_OFFSET_US = 11644473600000000n;

export function chromiumTimeToDate(micros: bigint | number): Date {
  const n = typeof micros === 'bigint' ? micros : BigInt(micros);
  if (n <= 0n) {
    return new Date(0);
  }
  const unixUs = n - CHROMIUM_EPOCH_OFFSET_US;
  const ms = Number(unixUs / 1000n);
  const d = new Date(ms);
  if (!Number.isFinite(d.getTime()) || d.getUTCFullYear() < 1 || d.getUTCFullYear() > 9999) {
    return new Date(0);
  }
  return d;
}

export function dateToIso(d: Date): string {
  if (d.getTime() === 0 || !Number.isFinite(d.getTime())) {
    return new Date(0).toISOString();
  }
  return d.toISOString();
}
