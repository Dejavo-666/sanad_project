import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import {
  readSkillsApiError,
  skillsErrorKey,
  type SkillsErrorKey,
} from '@/modules/skills/error-messages';
import {
  createPracticalSubmitPostRoute,
  createReviewDecisionPostRoute,
} from '@/modules/skills/http';
import { submitPractical } from '@/modules/skills/service';
import {
  TEST_ORIGIN,
  makeSession,
  markingFor,
  restoreEnv,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
} from './helpers';

// Review item 7: specific conflict and evidence messages are shown instead of
// the generic conflict text, in both languages.
function errorsFor(locale: 'en' | 'ar'): Record<SkillsErrorKey, string> {
  const data = JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, 'skills.json'),
      'utf8',
    ),
  ) as { errors: Record<SkillsErrorKey, string> };
  return data.errors;
}

describe('skills error message mapping', () => {
  it('maps every server reason and evidence detail to a skills.errors key', () => {
    expect(skillsErrorKey({ reason: 'already_decided' })).toBe('alreadyDecided');
    expect(skillsErrorKey({ reason: 'already_submitted' })).toBe('alreadySubmitted');
    expect(skillsErrorKey({ reason: 'already_approved' })).toBe('alreadyApproved');
    expect(skillsErrorKey({ detail: 'invalid_evidence_count' })).toBe('invalidUploads');
    expect(skillsErrorKey({ detail: 'invalid_evidence_type' })).toBe('invalidUploads');
    expect(skillsErrorKey({ detail: 'duplicate_upload' })).toBe('invalidUploads');
  });

  it('falls back (null) for other reasons and for bodies without details', () => {
    expect(skillsErrorKey({ reason: 'self_review' })).toBeNull();
    expect(skillsErrorKey({ reason: 'not_approved' })).toBeNull();
    expect(skillsErrorKey({ reason: 'toString' })).toBeNull();
    expect(skillsErrorKey({ detail: 'constructor' })).toBeNull();
    expect(skillsErrorKey(undefined)).toBeNull();
    expect(skillsErrorKey('already_decided')).toBeNull();
    expect(skillsErrorKey({ reason: 42 })).toBeNull();
  });

  it('has every mapped message, different from the generic text, in English and Arabic', () => {
    const en = errorsFor('en');
    const ar = errorsFor('ar');
    const keys: SkillsErrorKey[] = [
      'alreadySubmitted',
      'alreadyApproved',
      'alreadyDecided',
      'invalidUploads',
    ];
    for (const key of keys) {
      expect(en[key], key).toBeTruthy();
      expect(ar[key], key).toMatch(/[\u0600-\u06ff]/);
    }
    expect(en.alreadyDecided).toBe('This submission has already been decided.');
  });

  it('gives null fields for a body that is not JSON', async () => {
    const result = await readSkillsApiError(
      new Response('<html>gateway error</html>', { status: 502 }),
    );
    expect(result).toEqual({ reason: null, key: null, message: null });
  });
});

describe('skills error mapping on real route responses', () => {
  let db: Db;
  let saved: SavedEnv;
  const taskId = tasksForField('automotive')[0]!.id;
  const notes =
    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';
  const headers = { Origin: TEST_ORIGIN, 'Content-Type': 'application/json' };

  beforeAll(async () => {
    saved = setupScriptedEnv();
    db = await createTestDb();
  });

  afterAll(() => {
    restoreEnv(saved);
  });

  it('reads "already decided" when a second reviewer approves after the first', async () => {
    const learner = await seedSkillsUser(db);
    const first = await seedSkillsUser(db, { role: 'reviewer' });
    const second = await seedSkillsUser(db, { role: 'reviewer' });
    const submission = await submitPractical(
      learner.id,
      taskId,
      {
        uploadIds: await seedUploadRows(db, learner.id, 'image', 2),
        notes,
        ownWorkConfirmed: true,
      },
      { db },
    );
    const body = JSON.stringify({
      decision: 'approved',
      marking: markingFor(taskId, 'met'),
    });
    const post = (reviewer: typeof first) =>
      createReviewDecisionPostRoute({
        db,
        getSession: async () => makeSession(reviewer),
      })(
        new Request(
          `${TEST_ORIGIN}/api/admin/reviews/${submission.id}/decision`,
          { method: 'POST', headers, body },
        ),
        { params: Promise.resolve({ id: submission.id }) },
      );
    expect((await post(first)).status).toBe(200);
    const late = await post(second);
    expect(late.status).toBe(409);
    const result = await readSkillsApiError(late);
    expect(result.reason).toBe('already_decided');
    expect(result.key).toBe('alreadyDecided');
    expect(result.message).toBeTruthy();
  });

  it('reads the evidence and already-submitted errors of the submit route', async () => {
    const learner = await seedSkillsUser(db);
    const submit = createPracticalSubmitPostRoute({
      db,
      getSession: async () => makeSession(learner),
    });
    const send = (uploadIds: string[]) =>
      submit(
        new Request(`${TEST_ORIGIN}/api/practical/${taskId}/submissions`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ uploadIds, notes, ownWorkConfirmed: true }),
        }),
        { params: Promise.resolve({ id: taskId }) },
      );
    const one = await seedUploadRows(db, learner.id, 'image', 1);
    const tooFew = await send(one);
    expect(tooFew.status).toBe(400);
    expect((await readSkillsApiError(tooFew)).key).toBe('invalidUploads');

    const [photo] = await seedUploadRows(db, learner.id, 'image', 1);
    const duplicate = await send([photo!, photo!]);
    expect(duplicate.status).toBe(400);
    expect((await readSkillsApiError(duplicate)).key).toBe('invalidUploads');

    const two = await seedUploadRows(db, learner.id, 'image', 2);
    expect((await send(two)).status).toBe(201);
    const again = await send(await seedUploadRows(db, learner.id, 'image', 2));
    expect(again.status).toBe(409);
    expect((await readSkillsApiError(again)).key).toBe('alreadySubmitted');
  });
});
