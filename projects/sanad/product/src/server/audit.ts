import 'server-only';
import crypto from 'node:crypto';
import { getDb, type Db } from '@/db/client';
import { auditLog } from '@/db/schema';

export type AuditEntry = {
  actorId?: string | null;
  action: string;
  target: string;
  data?: Record<string, unknown>;
};

export async function audit(
  entry: AuditEntry,
  dbOverride?: Db,
): Promise<string> {
  const db = dbOverride ?? (await getDb());
  const id = crypto.randomUUID();

  await db.insert(auditLog).values({
    id,
    actorId: entry.actorId ?? null,
    action: entry.action,
    target: entry.target,
    data: entry.data ?? {},
  });

  return id;
}
