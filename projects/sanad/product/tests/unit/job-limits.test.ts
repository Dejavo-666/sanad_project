import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { clearJobsRegistryForTests, getRegisteredJobTypes } from '@/server/jobs';

const JOB_MODULES = [
  '@/modules/academy/jobs',
  '@/modules/assistant/jobs',
  '@/modules/community/jobs',
  '@/modules/documents/jobs',
  '@/modules/expert/jobs',
  '@/modules/farm/jobs',
  '@/modules/guides/jobs',
  '@/modules/identification/jobs',
  '@/modules/plans/register',
  '@/modules/records/jobs',
  '@/modules/regions/jobs',
  '@/modules/search/jobs',
  '@/modules/skills/jobs',
  '@/modules/studio/jobs',
  '@/modules/visuals/jobs',
  '@/server/email/jobs',
] as const;

function tableJobTypes(): Set<string> {
  const markdown = fs.readFileSync(
    path.join(process.cwd(), 'docs', 'SECURITY.md'),
    'utf8',
  );
  const section = markdown.split('### Registered job types')[1] ?? '';
  const types = new Set<string>();
  for (const line of section.split('\n')) {
    const match = /^\|\s*`([^`]+)`\s*\|/.exec(line);
    if (match?.[1]) types.add(match[1]);
  }
  return types;
}

describe('registered job types and documented limits', () => {
  beforeAll(async () => {
    clearJobsRegistryForTests();
    for (const moduleName of JOB_MODULES) {
      await import(moduleName);
    }
  });

  afterAll(() => {
    clearJobsRegistryForTests();
  });

  it('documents every registered job type with a limit or a written reason', () => {
    const registered = getRegisteredJobTypes();
    const documented = tableJobTypes();

    expect(registered.length).toBeGreaterThanOrEqual(23);
    expect([...registered].filter((type) => !documented.has(type))).toEqual([]);
    expect([...documented].filter((type) => !registered.includes(type))).toEqual(
      [],
    );

    const markdown = fs.readFileSync(
      path.join(process.cwd(), 'docs', 'SECURITY.md'),
      'utf8',
    );
    for (const type of registered) {
      const line = markdown
        .split('\n')
        .find((entry) => entry.startsWith(`| \`${type}\` |`));
      expect(line, `Missing row for ${type}`).toBeDefined();
      const reason = line?.split('|')[2]?.trim() ?? '';
      expect(reason.length, `Empty reason for ${type}`).toBeGreaterThan(12);
      expect(reason).toMatch(
        /rate limit|plan counter|plan limit|administrator|started automatically|started by the app|reviewer|upload rate limit/i,
      );
    }
  });
});
