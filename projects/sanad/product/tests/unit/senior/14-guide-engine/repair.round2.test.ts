import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { applyRepairPatches } from '@/modules/guides/checks';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

describe('senior guide round 2 repair edge cases', () => {
  it('ignores a repair patch that targets a field that does not exist in the guide', () => {
    const content = fixtureContent();
    const result = applyRepairPatches(content, [
      {
        path: 'overview.injectedField',
        value: 'injected',
      },
    ]);
    expect(result.appliedFields).not.toContain('overview.injectedField');
    expect(Reflect.get(result.content.overview, 'injectedField')).toBeUndefined();
  });
});
