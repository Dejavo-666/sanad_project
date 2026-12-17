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

describe('senior guide repair patch regressions', () => {
  it('does not let a repair patch pollute Object.prototype through __proto__', () => {
    const key = 'seniorGuidePrototypeProbe';
    Reflect.deleteProperty(Object.prototype, key);
    try {
      const content = fixtureContent();
      const result = applyRepairPatches(content, [
        {
          path: `__proto__.${key}`,
          value: 'polluted',
        },
      ]);
      expect(result.appliedFields).not.toContain(`__proto__.${key}`);
      expect(Reflect.get(Object.prototype, key)).toBeUndefined();
    } finally {
      Reflect.deleteProperty(Object.prototype, key);
    }
  });
});
