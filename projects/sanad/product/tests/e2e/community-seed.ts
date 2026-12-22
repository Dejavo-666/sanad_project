import { eq } from 'drizzle-orm';
import { closeDb, getDb } from '../../src/db/client';
import * as schema from '../../src/db/schema';
import { resetEnvForTests } from '../../src/lib/env';
import {
  addProjectUploads,
  createProject,
} from '../../src/modules/projects/service';
import {
  completeProject,
  setProjectPhotoRole,
} from '../../src/modules/records/service';
import { createUpload } from '../../src/modules/uploads/service';
import { createSmallJpeg } from '../fixtures/uploads';
import { applyTestEnv } from './skills-helpers';

type CommunitySeedInput = {
  dataDir: string;
  origin: string;
  userEmail: string;
  emails: readonly string[];
  locale: 'en' | 'ar';
  texts: {
    title: string;
    goal: string;
    notes: string;
  };
};

async function main(): Promise<void> {
  const raw = process.argv[2];
  if (!raw) throw new Error('Missing community seed input.');
  const input = JSON.parse(raw) as CommunitySeedInput;
  applyTestEnv(input.dataDir, input.origin);
  const db = await getDb();
  try {
    for (const email of input.emails) {
      const [accountRow] = await db
        .select({ id: schema.user.id })
        .from(schema.user)
        .where(eq(schema.user.email, email))
        .limit(1);
      if (!accountRow) {
        throw new Error(`Seed user ${email} was not found.`);
      }
      await db
        .update(schema.userProfiles)
        .set({ locale: input.locale })
        .where(eq(schema.userProfiles.userId, accountRow.id));
    }
    const [userRow] = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, input.userEmail))
      .limit(1);
    if (!userRow) {
      throw new Error(`Seed user ${input.userEmail} was not found.`);
    }
    const project = await createProject(
      userRow.id,
      {
        goal: input.texts.goal,
        kind: 'repair',
        categorySlug: 'plumbing',
        title: input.texts.title,
      },
      { db },
    );
    const before = await createUpload(
      {
        userId: userRow.id,
        data: await createSmallJpeg(160, 120, { r: 194, g: 65, b: 12 }),
        originalName: 'mixer-before.jpg',
      },
      { db },
    );
    const after = await createUpload(
      {
        userId: userRow.id,
        data: await createSmallJpeg(160, 120, { r: 11, g: 85, b: 99 }),
        originalName: 'mixer-after.jpg',
      },
      { db },
    );
    await addProjectUploads(userRow.id, project.id, [before.id, after.id], { db });
    await setProjectPhotoRole(userRow.id, project.id, before.id, 'before', { db });
    await setProjectPhotoRole(userRow.id, project.id, after.id, 'after', { db });
    await completeProject(
      userRow.id,
      project.id,
      {
        outcome: 'solved',
        notes: input.texts.notes,
        problems: [input.texts.goal],
        toolsUsed: [{ name: 'Hex key', size: '2.5 mm' }],
        partsUsed: [
          {
            name: 'Cartridge 35 mm',
            quantity: '1',
            spec: '35 mm ceramic',
          },
        ],
      },
      { db },
    );
    process.stdout.write(
      `COMMUNITY_SEED_RESULT ${JSON.stringify({ projectId: project.id })}\n`,
    );
  } finally {
    await closeDb();
    resetEnvForTests();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(
    `Community seed failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
