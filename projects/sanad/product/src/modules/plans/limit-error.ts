import { USAGE_METRICS, type UsageMetric } from './types';

export type LimitErrorInfo = {
  metric: UsageMetric;
  limit: number;
  used: number;
  resetsAt: string | null;
};

function isUsageMetric(value: unknown): value is UsageMetric {
  return typeof value === 'string' && (USAGE_METRICS as readonly string[]).includes(value);
}

export function limitErrorFromPayload(payload: unknown): LimitErrorInfo | null {
  if (typeof payload !== 'object' || payload === null) {
    return null;
  }
  const error = (payload as { error?: { code?: unknown; details?: unknown } }).error;
  if (!error || error.code !== 'limit_reached') {
    return null;
  }
  const details = error.details;
  if (typeof details !== 'object' || details === null) {
    return null;
  }
  const record = details as Record<string, unknown>;
  if (!isUsageMetric(record.metric)) {
    return null;
  }
  const limit = Number(record.limit);
  const used = Number(record.used);
  if (!Number.isFinite(limit) || !Number.isFinite(used)) {
    return null;
  }
  const resetsAt =
    typeof record.resetsAt === 'string' && record.resetsAt.length > 0
      ? record.resetsAt
      : null;
  return { metric: record.metric, limit, used, resetsAt };
}

export async function readLimitError(
  response: Response,
): Promise<LimitErrorInfo | null> {
  try {
    return limitErrorFromPayload(await response.clone().json());
  } catch {
    return null;
  }
}
