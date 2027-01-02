const WINDOW_MS = 60_000;
const MAX_SENDS_PER_WINDOW = 8;
const MAX_SYNCS_PER_WINDOW = 4;
const MAX_VERIFIES_PER_WINDOW = 6;
export const MAX_SYNC_THREADS = 40;

type Bucket = { stamps: number[] };

const buckets = globalThis as unknown as {
  gmailSendLimit?: Bucket;
  gmailSyncLimit?: Bucket;
  gmailVerifyLimit?: Bucket;
};

function take(bucket: Bucket, max: number): boolean {
  const now = Date.now();
  bucket.stamps = bucket.stamps.filter((stamp) => now - stamp < WINDOW_MS);
  if (bucket.stamps.length >= max) return false;
  bucket.stamps.push(now);
  return true;
}

export function allowGmailSend(): boolean {
  buckets.gmailSendLimit ??= { stamps: [] };
  return take(buckets.gmailSendLimit, MAX_SENDS_PER_WINDOW);
}

export function allowGmailSync(): boolean {
  buckets.gmailSyncLimit ??= { stamps: [] };
  return take(buckets.gmailSyncLimit, MAX_SYNCS_PER_WINDOW);
}

export function allowGmailVerify(): boolean {
  buckets.gmailVerifyLimit ??= { stamps: [] };
  return take(buckets.gmailVerifyLimit, MAX_VERIFIES_PER_WINDOW);
}
