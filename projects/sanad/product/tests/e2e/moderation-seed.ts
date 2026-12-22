import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { closeDb, getDb } from '../../src/db/client';
import * as schema from '../../src/db/schema';
import { resetEnvForTests } from '../../src/lib/env';
import {
  acceptCommunityRules,
  createPost,
  createProfile,
  publishPost,
} from '../../src/modules/community/service';
import { createProject } from '../../src/modules/projects/service';
import { completeProject } from '../../src/modules/records/service';
import { applyTestEnv } from './skills-helpers';

type ModerationSeedInput = {
  dataDir: string;
  origin: string;
  locale: 'en' | 'ar';
  accounts: Array<{
    email: string;
    handle: string;
    displayName: string;
  }>;
  ranaEmail: string;
  adminEmail: string;
  texts: {
    reportTitle: string;
    reportBody: string;
    projectTitle: string;
    projectGoal: string;
    projectNotes: string;
  };
};

async function main(): Promise<void> {
  const raw = process.argv[2];
  if (!raw) throw new Error('Missing moderation seed input.');
  const input = JSON.parse(raw) as ModerationSeedInput;
  applyTestEnv(input.dataDir, input.origin);
  const db = await getDb();
  try {
    const userIds = new Map<string, string>();
    for (const account of input.accounts) {
      const [row] = await db
        .select({ id: schema.user.id })
        .from(schema.user)
        .where(eq(schema.user.email, account.email))
        .limit(1);
      if (!row) throw new Error(`Seed user ${account.email} was not found.`);
      userIds.set(account.email, row.id);
      await db
        .update(schema.userProfiles)
        .set({ locale: input.locale })
        .where(eq(schema.userProfiles.userId, row.id));
      await createProfile(
        row.id,
        {
          handle: account.handle,
          displayName: account.displayName,
          bio: null,
          visibility: 'everyone',
        },
        { db },
      );
    }
    const ranaId = userIds.get(input.ranaEmail);
    const adminId = userIds.get(input.adminEmail);
    if (!ranaId || !adminId) {
      throw new Error('Rana or admin account is missing.');
    }
    await acceptCommunityRules(ranaId, { db });

    const reportPost = await createPost(
      ranaId,
      {
        kind: 'tip',
        title: input.texts.reportTitle,
        audience: 'everyone',
        tip: input.texts.reportBody,
      },
      { db },
    );
    await publishPost(
      { id: adminId, role: 'admin' },
      reportPost.id,
      'published',
      { db },
    );

    const project = await createProject(
      ranaId,
      {
        goal: input.texts.projectGoal,
        kind: 'repair',
        categorySlug: 'plumbing',
        title: input.texts.projectTitle,
      },
      { db },
    );
    await completeProject(
      ranaId,
      project.id,
      {
        outcome: 'solved',
        notes: input.texts.projectNotes,
        problems: [input.texts.projectGoal],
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
    const projectPost = await createPost(
      ranaId,
      {
        kind: 'project',
        projectId: project.id,
        title: input.texts.projectTitle,
        audience: 'everyone',
        choices: {
          description: true,
          problems: true,
          tools: true,
          notes: true,
        },
        photoReminderChecked: true,
      },
      { db },
    );
    await publishPost(
      { id: adminId, role: 'admin' },
      projectPost.id,
      'published',
      { db },
    );

    // Rana has not accepted the current community rules yet: the browser
    // journey accepts them when the share form asks.
    await db
      .update(schema.communityProfiles)
      .set({ rulesAcceptedAt: null, rulesVersion: null })
      .where(eq(schema.communityProfiles.userId, ranaId));

    process.stdout.write(
      `MODERATION_SEED_RESULT ${JSON.stringify({
        reportPostId: reportPost.id,
        projectPostId: projectPost.id,
        projectId: project.id,
        seed: crypto.randomUUID(),
      })}\n`,
    );
  } finally {
    await closeDb();
    resetEnvForTests();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(
    `Moderation seed failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
