import crypto from 'node:crypto';

export type VerifiablePostFields = {
  title: string;
  body: string;
  share: unknown;
  videoDescription: string | null;
  version: number;
};

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(',')}}`;
}

export function canonicalVerificationPayload(
  fields: VerifiablePostFields,
): string {
  return stableStringify({
    title: fields.title,
    body: fields.body,
    share: fields.share ?? {},
    videoDescription: fields.videoDescription ?? null,
    version: fields.version,
  });
}

export function computeVerifiedHash(fields: VerifiablePostFields): string {
  return crypto
    .createHash('sha256')
    .update(canonicalVerificationPayload(fields), 'utf8')
    .digest('hex');
}

/** Set when a reviewer limits, turns down or removes a post marked earlier. */
export const CLEARED_VERIFICATION = {
  verifiedAt: null,
  verifiedBy: null,
  verifiedHash: null,
  trust: 'community',
} as const;

export function isVerifiedHashValid(row: {
  title: string;
  body: string;
  share: unknown;
  videoDescription: string | null;
  version: number;
  verifiedAt: Date | string | null;
  verifiedHash: string | null;
}): boolean {
  if (!row.verifiedAt || !row.verifiedHash) {
    return false;
  }
  try {
    return (
      computeVerifiedHash({
        title: row.title,
        body: row.body,
        share: row.share,
        videoDescription: row.videoDescription,
        version: row.version,
      }) === row.verifiedHash
    );
  } catch (error) {
    console.error(
      'moderation.verify_hash_failed',
      error instanceof Error ? error.name : 'UnknownError',
    );
    return false;
  }
}
