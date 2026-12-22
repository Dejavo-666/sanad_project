import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { manufacturerDomains, userProfiles } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { refreshDocumentSourceTypes } from '@/modules/documents/service';

const SHARED_HOST_SUFFIXES = [
  'github.io',
  'gitlab.io',
  'blogspot.com',
  'appspot.com',
  'herokuapp.com',
  'vercel.app',
  'netlify.app',
  'pages.dev',
  'wordpress.com',
  'wixsite.com',
  'weebly.com',
  'tumblr.com',
  'cloudfront.net',
  'azurewebsites.net',
  'firebaseapp.com',
  'web.app',
  'glitch.me',
];

const PUBLIC_SUFFIXES = new Set([
  'com',
  'net',
  'org',
  'edu',
  'gov',
  'mil',
  'int',
  'co.uk',
  'org.uk',
  'ac.uk',
  'gov.uk',
  'com.jo',
  'org.jo',
  'edu.jo',
  'gov.jo',
  'net.jo',
  'com.au',
  'org.au',
  'com.br',
  'com.cn',
  'co.jp',
  'com.sa',
  'com.eg',
  'com.tr',
  'co.in',
  'com.pk',
  'com.my',
  'com.sg',
]);

const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;

export function normalizeManufacturerDomain(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new AppError('bad_request', 400, { detail: 'domain_invalid' });
  }
  const input = raw.trim().toLowerCase();
  if (
    input.length < 3 ||
    input.length > 253 ||
    input.startsWith('.') ||
    input.includes('://') ||
    /[/\\?#@:\s]/.test(input)
  ) {
    throw new AppError('bad_request', 400, { detail: 'domain_invalid' });
  }
  let parsed: URL;
  try {
    parsed = new URL(`http://${input}`);
  } catch {
    throw new AppError('bad_request', 400, { detail: 'domain_invalid' });
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (
    !host ||
    host.length > 253 ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    IPV4_RE.test(host) ||
    host.includes(':') ||
    host.startsWith('[') ||
    host.includes('..')
  ) {
    throw new AppError('bad_request', 400, { detail: 'domain_invalid' });
  }
  if (!/^[a-z0-9.-]+$/.test(host) || host.split('.').some((label) => !label)) {
    throw new AppError('bad_request', 400, { detail: 'domain_invalid' });
  }
  const labels = host.split('.');
  const suffix = labels[labels.length - 1] ?? '';
  if (IPV4_RE.test(host) || /^\d+$/.test(suffix)) {
    throw new AppError('bad_request', 400, { detail: 'domain_invalid' });
  }
  if (labels.length < 2) {
    throw new AppError('bad_request', 400, { detail: 'domain_too_broad' });
  }
  if (PUBLIC_SUFFIXES.has(host)) {
    throw new AppError('bad_request', 400, { detail: 'domain_too_broad' });
  }
  for (const shared of SHARED_HOST_SUFFIXES) {
    if (host === shared || host.endsWith(`.${shared}`)) {
      throw new AppError('bad_request', 400, { detail: 'domain_too_broad' });
    }
  }
  return host;
}

export async function listManufacturerDomains(
  options: { db?: Db } = {},
): Promise<Array<{ domain: string; manufacturer: string; note: string | null; addedAt: string | null }>> {
  const db = options.db ?? (await getDb());
  const rows = await db
    .select({
      domain: manufacturerDomains.domain,
      manufacturer: manufacturerDomains.manufacturer,
      note: manufacturerDomains.note,
      addedAt: manufacturerDomains.addedAt,
    })
    .from(manufacturerDomains)
    .orderBy(asc(manufacturerDomains.domain));
  return rows.map((row) => ({
    domain: row.domain,
    manufacturer: row.manufacturer,
    note: row.note,
    addedAt: row.addedAt ? row.addedAt.toISOString() : null,
  }));
}

async function verifyAdmin(db: Db, actorId: string): Promise<void> {
  const [actor] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, actorId))
    .limit(1);
  if (!actor || actor.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'admin_required' });
  }
}

export async function addManufacturerDomain(
  actorId: string,
  input: { domain: string; manufacturer: string; note: string },
  options: { db?: Db; now?: Date } = {},
): Promise<{ domain: string; manufacturer: string; refreshedDocuments: number }> {
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  await verifyAdmin(db, actorId);
  const domain = normalizeManufacturerDomain(input.domain);
  const manufacturer = (input.manufacturer ?? '').trim().slice(0, 120);
  const note = (input.note ?? '').trim().slice(0, 500);
  if (manufacturer.length < 2) {
    throw new AppError('bad_request', 400, { detail: 'manufacturer_required' });
  }
  if (note.length < 3) {
    throw new AppError('bad_request', 400, { detail: 'note_required' });
  }
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [inserted] = await txDb
      .insert(manufacturerDomains)
      .values({
        domain,
        manufacturer,
        note,
        addedBy: actorId,
        addedAt: now,
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning({ domain: manufacturerDomains.domain });
    if (!inserted) {
      throw new AppError('conflict', 409, { detail: 'domain_exists' });
    }
    const refreshedDocuments = await refreshDocumentSourceTypes(txDb);
    await audit(
      {
        actorId,
        action: 'admin.domain_added',
        target: `domain:${domain}`,
        data: { manufacturer, note, refreshedDocuments },
      },
      txDb,
    );
    return { domain, manufacturer, refreshedDocuments };
  });
}

export async function removeManufacturerDomain(
  actorId: string,
  rawDomain: string,
  options: { db?: Db; now?: Date } = {},
): Promise<{ domain: string; refreshedDocuments: number }> {
  const db = options.db ?? (await getDb());
  await verifyAdmin(db, actorId);
  const domain = normalizeManufacturerDomain(rawDomain);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [deleted] = await txDb
      .delete(manufacturerDomains)
      .where(eq(manufacturerDomains.domain, domain))
      .returning({ domain: manufacturerDomains.domain });
    if (!deleted) throw new AppError('not_found', 404);
    const refreshedDocuments = await refreshDocumentSourceTypes(txDb);
    await audit(
      {
        actorId,
        action: 'admin.domain_removed',
        target: `domain:${deleted.domain}`,
        data: { refreshedDocuments },
      },
      txDb,
    );
    return { domain: deleted.domain, refreshedDocuments };
  });
}
