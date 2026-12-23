import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  approveLessonContent,
  hideLessonByAdmin,
  markLessonStillCorrect,
  showLessonByAdmin,
} from '@/modules/studio/lessons-actions';
import {
  compareSharedFixVersions,
  editSharedFix,
  getAdminFix,
  listAdminFixes,
  restoreSharedFix,
  runFixEditableChecks,
  setSharedFixAction,
} from '@/modules/studio/fixes-admin';
import { isLessonHeld } from '@/modules/moderation/reports';
import { loadGuideFixture } from '../../assistant/helpers';
import { applyTestEnv, insertSharedFix, seedUser } from './helpers';

describe('senior shared fixes and lesson actions', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let reviewer: string;
  let author: string;
  const now = new Date('2026-12-22T12:00:00.000Z');

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    db = await createTestDb();
    reviewer = await seedUser(db, { role: 'reviewer', name: 'Huda Reviewer' });
    author = await seedUser(db, { role: 'user', name: 'Rana Author' });
  });

  afterEach(() => {
    restoreEnv();
  });

  it('edits readable fix text as a new version, compares and restores it', async () => {
    const content = loadGuideFixture('plumbing.en.json');
    const fixId = await insertSharedFix(db, author, content, {
      trust: 'expert',
      riskLevel: 'caution',
    });
    const edited = structuredClone(content);
    edited.overview.howItWorks =
      'Stop the water, fit the matching cartridge gently and test the tap for leaks.';
    const saved = await editSharedFix(
      reviewer,
      fixId,
      { content: edited, note: 'Clarify how it works' },
      { db },
    );
    expect(saved.version).toBe(2);
    expect(saved.fix.trust).toBe('general_ai');

    const [history] = await db
      .select()
      .from(schema.fixLibraryVersions)
      .where(eq(schema.fixLibraryVersions.fixId, fixId));
    expect(history?.version).toBe(1);
    expect((history?.content as { overview?: { howItWorks?: string } }).overview?.howItWorks).toBe(
      content.overview.howItWorks,
    );

    const compared = await compareSharedFixVersions(fixId, 1, 2, { db });
    expect(compared.same).toBe(false);
    expect(
      compared.changed.some((change) => change.path === 'overview.howItWorks'),
    ).toBe(true);

    const restored = await restoreSharedFix(reviewer, fixId, 1, { db });
    expect(restored.version).toBe(3);
    expect(restored.content.overview.howItWorks).toBe(content.overview.howItWorks);
  });

  it('allows editing a fix that keeps a link to a manufacturer domain', async () => {
    await db.insert(schema.manufacturerDomains).values({
      domain: 'acme-taps.example',
      manufacturer: 'Acme Taps',
      createdAt: now,
    });
    const content = loadGuideFixture('plumbing.en.json');
    content.overview.goal = `${content.overview.goal} The maker publishes the sheet at https://acme-taps.example/manual.pdf.`;
    const fixId = await insertSharedFix(db, author, content, { riskLevel: 'caution' });
    const edited = structuredClone(content);
    edited.overview.howItWorks =
      'Stop the water, fit the matching cartridge and test the tap gently.';
    const saved = await editSharedFix(reviewer, fixId, { content: edited }, { db });
    expect(saved.version).toBe(2);
  });

  it('rejects non-editable fields, private contacts, raw codes and new hazards in fix edits', () => {
    const content = loadGuideFixture('plumbing.en.json');
    const changedTool = structuredClone(content);
    changedTool.tools[0]!.name = 'Different tool name';
    expect(
      runFixEditableChecks(content, changedTool, 'caution').some(
        (issue) => issue.code === 'not_editable' && issue.path === 'tools[0].name',
      ),
    ).toBe(true);

    const contact = structuredClone(content);
    contact.overview.goal = `${contact.overview.goal} Call 0791234567 or owner@example.com or https://bad.example/page.`;
    expect(
      runFixEditableChecks(content, contact, 'caution').some(
        (issue) => issue.code === 'privacy',
      ),
    ).toBe(true);

    const raw = structuredClone(content);
    raw.overview.goal = `${raw.overview.goal} Check {{fact:abc}} first.`;
    expect(
      runFixEditableChecks(content, raw, 'caution').some(
        (issue) => issue.code === 'raw_code',
      ),
    ).toBe(true);

    const unsafe = structuredClone(content);
    unsafe.overview.howItWorks =
      'Open the gas water heater burner and repair it yourself.';
    expect(
      runFixEditableChecks(content, unsafe, 'caution').some(
        (issue) => issue.code === 'safety',
      ),
    ).toBe(true);

    const number = structuredClone(content);
    number.finalCheck.expected = [
      'The retaining nut is tightened to 25 N·m and no water leaks.',
    ];
    expect(
      runFixEditableChecks(content, number, 'caution').some(
        (issue) => issue.code === 'claims',
      ),
    ).toBe(true);
  });

  it('changes fix status and trust, and lists reports without reporter names', async () => {
    const content = loadGuideFixture('plumbing.en.json');
    const fixId = await insertSharedFix(db, author, content);
    const approved = await setSharedFixAction(reviewer, fixId, 'approve', { db, now });
    expect(approved).toMatchObject({ status: 'active', trust: 'expert' });
    const queued = await setSharedFixAction(reviewer, fixId, 'queue', { db, now });
    expect(queued).toMatchObject({ status: 'review', trust: 'expert' });
    const hidden = await setSharedFixAction(reviewer, fixId, 'hide', { db, now });
    expect(hidden.status).toBe('hidden');

    for (let index = 0; index < 3; index += 1) {
      const reporter = await seedUser(db, { name: `Reporter ${index}` });
      await db.insert(schema.reports).values({
        id: `${fixId}-report-${index}`,
        reporterId: reporter,
        targetType: 'fix',
        targetId: fixId,
        reason: 'unsafe',
        details: 'Reporter words that must not include the reporter name.',
        status: 'open',
        createdAt: now,
        updatedAt: now,
      });
    }
    const detailBefore = await getAdminFix(fixId, { db });
    expect(detailBefore?.fix.reportCount).toBe(3);
    expect(detailBefore?.reports).toHaveLength(3);
    const list = await listAdminFixes({ reportedOnly: true, status: 'hidden' }, { db });
    expect(list.items).toHaveLength(1);
    expect(list.items[0]).toMatchObject({ id: fixId, reportCount: 3, status: 'hidden' });
    const detail = await getAdminFix(fixId, { db });
    expect(detail?.reports).toHaveLength(3);
    const serialized = JSON.stringify({ list, detail });
    expect(serialized).not.toContain('Reporter 0');
    for (const report of detail?.reports ?? []) {
      expect(Object.keys(report).sort()).toEqual([
        'createdAt',
        'details',
        'id',
        'reason',
        'status',
      ]);
    }
  });

  it('approves lesson content, marks it still correct with a date and keeps those audits', async () => {
    const [lesson] = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .limit(1);
    if (!lesson) throw new Error('Seed must contain a lesson.');
    const contents = await db
      .select({ id: schema.lessonContents.id, locale: schema.lessonContents.locale })
      .from(schema.lessonContents)
      .where(eq(schema.lessonContents.lessonId, lesson.id));
    expect(contents.length).toBeGreaterThan(0);
    const target = contents[0]!;

    const approved = await approveLessonContent(reviewer, target.id, { db, now });
    expect(approved.trust).toBe('expert');
    const [contentRow] = await db
      .select()
      .from(schema.lessonContents)
      .where(eq(schema.lessonContents.id, target.id));
    expect(contentRow?.trust).toBe('expert');
    expect(contentRow?.reviewedBy).toBe(reviewer);

    await markLessonStillCorrect(reviewer, lesson.id, '2027-05-01', { db, now });
    const afterDate = await db
      .select()
      .from(schema.lessonContents)
      .where(eq(schema.lessonContents.lessonId, lesson.id));
    expect(afterDate.every((row) => row.outdatedAfter === '2027-05-01')).toBe(true);

    await markLessonStillCorrect(reviewer, lesson.id, undefined, {
      db,
      now: new Date('2026-12-22T12:00:00.000Z'),
    });
    const afterDefaultDate = await db
      .select()
      .from(schema.lessonContents)
      .where(eq(schema.lessonContents.lessonId, lesson.id));
    expect(afterDefaultDate.every((row) => row.outdatedAfter === '2027-12-22')).toBe(true);

    await expect(
      markLessonStillCorrect(reviewer, lesson.id, '2026-02-30', { db, now }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.target, `lesson:${lesson.id}`));
    expect(audits.map((row) => row.action)).toEqual(
      expect.arrayContaining(['studio.lesson_approve', 'studio.lesson_still_correct']),
    );
  });

  it('holds a lesson through moderation and releases it, refusing non-reviewers', async () => {
    const [lesson] = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .limit(1);
    if (!lesson) throw new Error('Seed must contain a lesson.');
    await expect(
      hideLessonByAdmin(author, lesson.id, { db, now }),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    const hidden = await hideLessonByAdmin(reviewer, lesson.id, { db, now });
    expect(hidden.held).toBe(true);
    expect(await isLessonHeld(lesson.id, { db })).toBe(true);
    const [caseRow] = await db
      .select()
      .from(schema.moderationCases)
      .where(eq(schema.moderationCases.id, hidden.caseId));
    expect(caseRow?.status).toBe('waiting');
    expect(caseRow?.trigger).toBe('reports');

    const shown = await showLessonByAdmin(reviewer, lesson.id, { db, now });
    expect(shown.released).toBeGreaterThanOrEqual(1);
    expect(await isLessonHeld(lesson.id, { db })).toBe(false);
    const [caseAfter] = await db
      .select()
      .from(schema.moderationCases)
      .where(eq(schema.moderationCases.id, hidden.caseId));
    expect(caseAfter?.status).toBe('done');
  });
});
