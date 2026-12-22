import 'server-only';
import { crc32 } from 'node:zlib';
import { and, asc, eq } from 'drizzle-orm';
import arRecords from '../../../messages/ar/records.json' with { type: 'json' };
import enRecords from '../../../messages/en/records.json' with { type: 'json' };
import { getDb, type Db } from '@/db/client';
import {
  documents,
  projectDocuments,
  projectRecords,
  projectUploads,
  projects,
  uploads,
  userProfiles,
  type LocaleCode,
  type TrustLevel,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { parseStoredGuideContent } from '@/modules/guides/compose';
import { guides } from '@/db/schema';
import { getStorage, type Storage } from '@/server/storage';
import {
  RECORD_SOURCES,
  type RecordSummary,
} from './types';

export type ProjectExportOptions = {
  db?: Db;
  storage?: Storage;
  now?: Date;
};

export type ProjectExportPhoto = {
  uploadId: string;
  fileName: string;
  zipPath: string;
  originalName: string;
  mime: string;
  role: string | null;
  stepKey: string | null;
  width: number | null;
  height: number | null;
  data: Buffer;
};

export type ProjectExportData = {
  version: 1;
  exportedAt: string;
  locale: LocaleCode;
  direction: 'ltr' | 'rtl';
  project: {
    id: string;
    title: string;
    goal: string | null;
    kind: string;
    status: string;
    categorySlug: string | null;
    outcome: string | null;
    outcomeNotes: string | null;
    rating: number | null;
    createdAt: string;
    updatedAt: string;
    completedAt: string | null;
  };
  record: RecordSummary | null;
  guide: {
    id: string;
    version: number;
    locale: string;
    riskLevel: string;
    trust: string;
    content: Record<string, unknown>;
  } | null;
  photos: Array<Omit<ProjectExportPhoto, 'data'> & { dataUrl: string | null }>;
  documents: Array<{
    id: string;
    title: string;
    publisher: string | null;
    sourceType: string;
    sourceUrl: string | null;
    models: string[];
    pages: number;
    status: string;
    note: string;
  }>;
  sources: RecordSummary['sources'];
};

type Messages = typeof enRecords;

function messagesForLocale(locale: LocaleCode): Messages {
  return locale === 'ar' ? (arRecords as Messages) : enRecords;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function looksArabic(text: string): boolean {
  const arabic = text.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  const latin = text.match(/[A-Za-z]/g)?.length ?? 0;
  return arabic > 0 && arabic >= latin / 2;
}

function detectLocaleAndDirection(input: {
  profileLocale: LocaleCode;
  projectTitle: string;
  goal: string | null;
  record: RecordSummary | null;
}): { locale: LocaleCode; direction: 'ltr' | 'rtl' } {
  const sample = [
    input.projectTitle,
    input.goal ?? '',
    ...(input.record?.sentences ?? []),
    input.record?.solution ?? '',
  ].join(' ');
  if (looksArabic(sample) && input.profileLocale !== 'ar') {
    return { locale: 'ar', direction: 'rtl' };
  }
  return {
    locale: input.profileLocale,
    direction: input.profileLocale === 'ar' ? 'rtl' : 'ltr',
  };
}

function parseSummary(raw: unknown): RecordSummary | null {
  if (!isRecord(raw) || typeof raw.title !== 'string') {
    return null;
  }
  return raw as unknown as RecordSummary;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(value: string | null | undefined, locale: LocaleCode): string {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return value.slice(0, 10);
  }
}

function replacePlaceholders(
  template: string,
  values: Record<string, string | number>,
): string {
  let text = template;
  for (const [key, value] of Object.entries(values)) {
    text = text.split(`{${key}}`).join(String(value));
  }
  return text;
}

function sanitizeZipPhotoName(
  originalName: string,
  index: number,
  mime: string,
): string {
  const cleaned = originalName
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/[\\/:]/g, '_')
    .replace(/^\.+/, '')
    .trim()
    .slice(0, 180);
  if (cleaned.length > 0) {
    return cleaned;
  }
  const ext =
    mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  return `photo-${index + 1}.${ext}`;
}

function makeUniqueName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name);
    return name;
  }
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  let counter = 2;
  while (used.has(`${base}-${counter}${ext}`)) {
    counter += 1;
  }
  const unique = `${base}-${counter}${ext}`;
  used.add(unique);
  return unique;
}

function dosDateTime(date: Date): { time: number; date: number } {
  const year = Math.max(1980, Math.min(2107, date.getUTCFullYear()));
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = Math.floor(date.getUTCSeconds() / 2);
  return {
    time: (hours << 11) | (minutes << 5) | seconds,
    date: ((year - 1980) << 9) | (month << 5) | day,
  };
}

export type ZipEntry = {
  name: string;
  data: Buffer;
};

export function createStoredZip(entries: readonly ZipEntry[], now = new Date()): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  const { time, date } = dosDateTime(now);
  let offset = 0;
  for (const entry of entries) {
    const nameBytes = Buffer.from(entry.name, 'utf8');
    const data = entry.data;
    const checksum = crc32(data) >>> 0;
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 file names
    localHeader.writeUInt16LE(0, 8); // stored (no compression)
    localHeader.writeUInt16LE(time, 10);
    localHeader.writeUInt16LE(date, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(data.byteLength, 18);
    localHeader.writeUInt32LE(data.byteLength, 22);
    localHeader.writeUInt16LE(nameBytes.byteLength, 26);
    localHeader.writeUInt16LE(0, 28);
    localParts.push(localHeader, nameBytes, data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(time, 12);
    centralHeader.writeUInt16LE(date, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(data.byteLength, 20);
    centralHeader.writeUInt32LE(data.byteLength, 24);
    centralHeader.writeUInt16LE(nameBytes.byteLength, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    centralParts.push(centralHeader, nameBytes);

    offset += localHeader.byteLength + nameBytes.byteLength + data.byteLength;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.byteLength, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, ...centralParts, end]);
}

function renderList(
  items: readonly string[],
  noneLabel: string,
): string {
  if (items.length === 0) {
    return `<p class="muted">${escapeHtml(noneLabel)}</p>`;
  }
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function renderHtml(input: {
  data: ProjectExportData;
  messages: Messages;
  locale: LocaleCode;
  direction: 'ltr' | 'rtl';
}): string {
  const { data, messages, locale, direction } = input;
  const t = messages.export;
  const project = data.project;
  const record = data.record;
  const guideContent = data.guide?.content as
    | {
        overview?: { goal?: string; finalResult?: string; howItWorks?: string };
      }
    | undefined;
  const sections: string[] = [];

  sections.push(`
    <header>
      <p class="eyebrow">${escapeHtml(t.title)}</p>
      <h1>${escapeHtml(project.title)}</h1>
      <p class="muted">${escapeHtml(
        replacePlaceholders(t.generated, {
          date: formatDate(data.exportedAt, locale),
        }),
      )}</p>
    </header>
  `);

  sections.push(`
    <section>
      <h2>${escapeHtml(t.project)}</h2>
      <dl>
        <dt>${escapeHtml(t.goal)}</dt><dd>${escapeHtml(project.goal ?? t.none)}</dd>
        <dt>${escapeHtml(t.category)}</dt><dd>${escapeHtml(project.categorySlug ?? t.none)}</dd>
        <dt>${escapeHtml(t.kind)}</dt><dd>${escapeHtml(project.kind)}</dd>
        <dt>${escapeHtml(t.status)}</dt><dd>${escapeHtml(project.status)}</dd>
        <dt>${escapeHtml(t.outcome)}</dt><dd>${escapeHtml(project.outcome ?? t.none)}</dd>
        <dt>${escapeHtml(t.rating)}</dt><dd>${
          project.rating !== null ? escapeHtml(`${project.rating} / 5`) : escapeHtml(t.none)
        }</dd>
        <dt>${escapeHtml(t.notes)}</dt><dd>${escapeHtml(project.outcomeNotes ?? t.none)}</dd>
      </dl>
    </section>
  `);

  if (record) {
    const parts = record.parts.map((part) => {
      const pieces = [part.name];
      if (part.quantity || part.unit) {
        pieces.push([part.quantity, part.unit].filter(Boolean).join(' '));
      }
      if (part.spec) {
        pieces.push(part.spec);
      }
      if (part.compatibility) {
        pieces.push(part.compatibility);
      }
      if (part.note) {
        pieces.push(part.note);
      }
      return pieces.filter(Boolean).join(' — ');
    });
    const tools = record.tools.map((tool) =>
      [tool.name, tool.purpose, tool.size].filter(Boolean).join(' — '),
    );
    const steps = record.stepsDone.map((step) =>
      [step.title, step.note, formatDate(step.completedAt, locale)]
        .filter(Boolean)
        .join(' — '),
    );
    const tests = record.finalCheck.tests.map((test) => {
      const expected = test.expected ? ` (${test.expected})` : '';
      const note = test.note ? ` — ${test.note}` : '';
      return `${test.test}${expected}: ${test.status}${note}`;
    });
    const checklist = record.finalCheck.checklist.map((item) =>
      `${item.checked ? '[x]' : '[ ]'} ${item.text}`,
    );
    const maintenance = record.finalCheck.maintenance;
    const inspection = record.professionalInspection;
    const inspectionText =
      inspection.text ?? t.none;
    let inspectionStatus = t.professionalNotYet;
    if (inspection.status === 'done' && inspection.doneBy) {
      inspectionStatus = inspection.date
        ? replacePlaceholders(t.professionalDone, {
            name: inspection.doneBy,
            date: inspection.date,
          })
        : replacePlaceholders(t.professionalDoneNoDate, {
            name: inspection.doneBy,
          });
    }
    sections.push(`
      <section>
        <h2>${escapeHtml(t.summary)}</h2>
        ${renderList(record.sentences, t.none)}
        <h3>${escapeHtml(t.symptoms)}</h3>
        ${renderList(record.symptoms, t.none)}
        <dl>
          <dt>${escapeHtml(t.cause)}</dt><dd>${escapeHtml(record.cause ?? t.none)}</dd>
          <dt>${escapeHtml(t.solution)}</dt><dd>${escapeHtml(record.solution ?? t.none)}</dd>
        </dl>
        <h3>${escapeHtml(t.problems)}</h3>
        ${renderList(record.problems, t.none)}
        <h3>${escapeHtml(t.parts)}</h3>
        ${renderList(parts, t.none)}
        <h3>${escapeHtml(t.tools)}</h3>
        ${renderList(tools, t.none)}
        <h3>${escapeHtml(t.stepsDone)}</h3>
        ${renderList(steps, t.none)}
        <h3>${escapeHtml(t.finalCheck)}</h3>
        ${renderList(checklist, t.none)}
        <h4>${escapeHtml(t.tests)}</h4>
        ${renderList(tests, t.none)}
        <h4>${escapeHtml(t.maintenance)}</h4>
        ${renderList(maintenance, t.none)}
        <h4>${escapeHtml(t.professionalInspection)}</h4>
        <p>${escapeHtml(inspectionText)}</p>
        <p>${escapeHtml(inspectionStatus)}</p>
      </section>
    `);
  } else if (guideContent?.overview?.goal || guideContent?.overview?.finalResult) {
    sections.push(`
      <section>
        <h2>${escapeHtml(t.summary)}</h2>
        ${renderList(
          [
            guideContent.overview.goal ?? '',
            guideContent.overview.finalResult ?? '',
          ].filter((part) => part.trim().length > 0),
          t.none,
        )}
      </section>
    `);
  }

  if (data.photos.length > 0) {
    sections.push(`
      <section>
        <h2>${escapeHtml(t.photos)}</h2>
        <div class="photos">
          ${data.photos
            .map((photo) => {
              const role = photo.role ?? t.photoUnmarked;
              return `<figure>${
                photo.dataUrl
                  ? `<img src="${escapeHtml(photo.dataUrl)}" alt="${escapeHtml(photo.originalName)}" />`
                  : ''
              }<figcaption>${escapeHtml(photo.originalName)} — ${escapeHtml(role)}</figcaption></figure>`;
            })
            .join('')}
        </div>
      </section>
    `);
  }

  const docList =
    data.documents.length === 0
      ? `<p class="muted">${escapeHtml(t.none)}</p>`
      : `<ul class="documents">${data.documents
          .map((doc) => {
            const pieces = [
              `<strong>${escapeHtml(doc.title)}</strong>`,
              doc.publisher ? escapeHtml(doc.publisher) : '',
              escapeHtml(doc.sourceType),
              doc.pages > 0 ? `${escapeHtml(t.pages)}: ${escapeHtml(doc.pages)}` : '',
              doc.sourceUrl ? escapeHtml(doc.sourceUrl) : '',
            ].filter(Boolean);
            return `<li>${pieces.join(' — ')}</li>`;
          })
          .join('')}</ul>`;
  sections.push(`
    <section>
      <h2>${escapeHtml(t.documents)}</h2>
      <p class="muted">${escapeHtml(t.documentsNotIncluded)}</p>
      ${docList}
    </section>
  `);

  const sourceLabels = messages.sources;
  const sources = data.sources;
  const sourceSection = `
    <section>
      <h2>${escapeHtml(t.sources)}</h2>
      <h3>${escapeHtml(sourceLabels.yourRecords)}</h3>
      ${renderList(sources.yourRecords, t.none)}
      <h3>${escapeHtml(sourceLabels.verifiedCommunity)}</h3>
      ${renderList(sources.verifiedCommunity, t.none)}
      <h3>${escapeHtml(sourceLabels.generalKnowledge)}</h3>
      ${renderList(sources.generalKnowledge, t.none)}
      <h3>${escapeHtml(sourceLabels.manufacturerDocuments)}</h3>
      ${
        sources.manufacturerDocuments.length === 0
          ? `<p class="muted">${escapeHtml(t.none)}</p>`
          : `<ul>${sources.manufacturerDocuments
              .map(
                (source) =>
                  `<li>${escapeHtml(source.title)}${source.pages ? ` — ${escapeHtml(source.pages)}` : ''} (${escapeHtml(source.trust)})</li>`,
              )
              .join('')}</ul>`
      }
    </section>
  `;
  sections.push(sourceSection);

  const dir = direction;
  return `<!doctype html>
<html lang="${locale}" dir="${dir}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(project.title)} — ${escapeHtml(t.title)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1.6; color: #14212B; background: #F4F7F8; }
  main { max-width: 900px; margin: 0 auto; background: #fff; border: 1px solid #D5DEE2; border-radius: 14px; padding: 24px; }
  h1 { margin: 4px 0 8px; font-size: 28px; }
  h2 { margin-top: 28px; font-size: 22px; border-bottom: 1px solid #D5DEE2; padding-bottom: 6px; }
  h3 { margin-top: 18px; font-size: 18px; }
  h4 { margin-top: 14px; font-size: 16px; }
  .eyebrow { margin: 0; color: #0B5563; font-size: 14px; font-weight: 600; }
  .muted { color: #52616B; }
  dl { display: grid; grid-template-columns: minmax(120px, 30%) 1fr; gap: 6px 14px; }
  dt { font-weight: 600; }
  dd { margin: 0; }
  ul { padding-inline-start: 22px; }
  .photos { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
  figure { margin: 0; border: 1px solid #D5DEE2; border-radius: 10px; overflow: hidden; background: #F4F7F8; }
  figure img { display: block; width: 100%; height: auto; }
  figcaption { padding: 8px; font-size: 13px; color: #52616B; }
  @media print { body { background: #fff; padding: 0; } main { border: 0; padding: 0; } }
</style>
</head>
<body>
<main>
${sections.join('\n')}
</main>
</body>
</html>`;
}

export async function exportProjectData(
  userId: string,
  projectId: string,
  options?: ProjectExportOptions,
): Promise<{
  data: ProjectExportData;
  photos: ProjectExportPhoto[];
  zip: Buffer;
  html: string;
  fileName: string;
}> {
  const db = options?.db ?? (await getDb());
  const storage = options?.storage ?? getStorage();
  const now = options?.now ?? new Date();
  const [projectRow] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!projectRow) {
    throw new AppError('not_found', 404);
  }
  const [profile] = await db
    .select({ locale: userProfiles.locale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  const profileLocale: LocaleCode = profile?.locale === 'ar' ? 'ar' : 'en';
  const [recordRow] = await db
    .select()
    .from(projectRecords)
    .where(
      and(
        eq(projectRecords.projectId, projectRow.id),
        eq(projectRecords.userId, userId),
      ),
    )
    .limit(1);
  const record = recordRow ? parseSummary(recordRow.summary) : null;

  const [guideRow] = projectRow.activeGuideId
    ? await db
        .select()
        .from(guides)
        .where(
          and(
            eq(guides.id, projectRow.activeGuideId),
            eq(guides.projectId, projectRow.id),
          ),
        )
        .limit(1)
    : [];
  const guide = guideRow
    ? {
        id: guideRow.id,
        version: guideRow.version,
        locale: guideRow.locale,
        riskLevel: guideRow.riskLevel,
        trust: guideRow.trust,
        content: parseStoredGuideContent(guideRow.content) as unknown as Record<
          string,
          unknown
        >,
      }
    : null;

  const uploadRows = await db
    .select({
      upload: uploads,
      role: projectUploads.role,
      stepKey: projectUploads.stepKey,
    })
    .from(projectUploads)
    .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
    .where(eq(projectUploads.projectId, projectRow.id))
    .orderBy(asc(projectUploads.createdAt), asc(projectUploads.id));

  const usedNames = new Set<string>();
  const photos: ProjectExportPhoto[] = [];
  for (let index = 0; index < uploadRows.length; index += 1) {
    const row = uploadRows[index];
    if (!row || row.upload.kind !== 'image' || row.upload.userId !== userId) {
      continue;
    }
    let data: Buffer;
    try {
      data = await storage.get(row.upload.storageKey);
    } catch {
      continue;
    }
    const baseName = sanitizeZipPhotoName(
      row.upload.originalName,
      index,
      row.upload.mime,
    );
    const uniqueName = makeUniqueName(baseName, usedNames);
    const zipPath = `photos/${uniqueName}`;
    photos.push({
      uploadId: row.upload.id,
      fileName: uniqueName,
      zipPath,
      originalName: row.upload.originalName,
      mime: row.upload.mime,
      role: row.role ?? record?.photoRoles?.[row.upload.id] ?? null,
      stepKey: row.stepKey,
      width: row.upload.width,
      height: row.upload.height,
      data,
    });
  }

  const documentRows = await db
    .select({
      document: documents,
    })
    .from(projectDocuments)
    .innerJoin(documents, eq(projectDocuments.documentId, documents.id))
    .where(eq(projectDocuments.projectId, projectRow.id))
    .orderBy(asc(documents.createdAt));
  const documentsExport = documentRows.map(({ document }) => ({
    id: document.id,
    title: document.title,
    publisher: document.publisher,
    sourceType: document.sourceType,
    sourceUrl: document.sourceUrl,
    models: Array.isArray(document.models) ? document.models : [],
    pages: document.pages,
    status: document.status,
    note: 'listed_not_included',
  }));

  const { locale, direction } = detectLocaleAndDirection({
    profileLocale,
    projectTitle: projectRow.title,
    goal: projectRow.goal,
    record,
  });
  const messages = messagesForLocale(locale);

  const sources: RecordSummary['sources'] = record?.sources ?? {
    yourRecords: record ? [record.title] : [],
    verifiedCommunity: [],
    generalKnowledge: record?.sentences ?? [],
    manufacturerDocuments:
      guideRow && guide
        ? (
            parseStoredGuideContent(guideRow.content).sources ?? []
          ).map((source) => ({
            documentId: source.documentId,
            title: source.title,
            pages: source.pages,
            trust: source.trust as TrustLevel,
          }))
        : [],
  };

  const data: ProjectExportData = {
    version: 1,
    exportedAt: now.toISOString(),
    locale,
    direction,
    project: {
      id: projectRow.id,
      title: projectRow.title,
      goal: projectRow.goal,
      kind: projectRow.kind,
      status: projectRow.status,
      categorySlug: projectRow.categorySlug,
      outcome: projectRow.outcome,
      outcomeNotes: projectRow.outcomeNotes,
      rating: projectRow.rating,
      createdAt: projectRow.createdAt.toISOString(),
      updatedAt: projectRow.updatedAt.toISOString(),
      completedAt: projectRow.completedAt?.toISOString() ?? null,
    },
    record,
    guide,
    photos: photos.map((photo) => ({
      uploadId: photo.uploadId,
      fileName: photo.fileName,
      zipPath: photo.zipPath,
      originalName: photo.originalName,
      mime: photo.mime,
      role: photo.role,
      stepKey: photo.stepKey,
      width: photo.width,
      height: photo.height,
      dataUrl: `data:${photo.mime};base64,${photo.data.toString('base64')}`,
    })),
    documents: documentsExport,
    sources,
  };
  const html = renderHtml({ data, messages, locale, direction });
  const entries: ZipEntry[] = [
    {
      name: 'project.json',
      data: Buffer.from(JSON.stringify(data, null, 2), 'utf8'),
    },
    { name: 'project.html', data: Buffer.from(html, 'utf8') },
    ...photos.map((photo) => ({ name: photo.zipPath, data: photo.data })),
  ];
  const zip = createStoredZip(entries, now);
  return {
    data,
    photos,
    zip,
    html,
    fileName: `project-${projectRow.id}.zip`,
  };
}

export async function buildProjectZip(
  userId: string,
  projectId: string,
  options?: ProjectExportOptions,
): Promise<Buffer> {
  const result = await exportProjectData(userId, projectId, options);
  return result.zip;
}

export const exportProjectZip = buildProjectZip;

export const EXPORT_SOURCE_LABELS = RECORD_SOURCES;
