import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkAcademyContent } from '@/modules/academy/content-checks';
import type { LessonContent } from '@/modules/academy/types';

const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function tempDir(prefix: string): string {
  fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
  const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', prefix));
  tempDirs.push(dir);
  return dir;
}

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
}

function writeJson(file: string, value: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function copyFixture(prefix: string): string {
  const dir = tempDir(prefix);
  fs.cpSync(fixtureRoot, dir, { recursive: true });
  return dir;
}

function editLesson(
  dir: string,
  locale: 'en' | 'ar',
  edit: (lesson: LessonContent) => void,
): void {
  const file = path.join(
    dir,
    'lessons',
    'plumbing',
    `fixture-water-awareness.${locale}.json`,
  );
  const lesson = readJson<LessonContent>(file);
  edit(lesson);
  writeJson(file, lesson);
}

type FixturePractical = {
  id: string;
  field: string;
  level: 1 | 2;
  moduleSlug: string;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
  instructions: { en: string[]; ar: string[] };
  requiredPhotos: { en: string[]; ar: string[] };
  markingList: { en: string[]; ar: string[] };
};

function makePractical(
  index: number,
  field: string,
  level: 1 | 2,
  moduleSlug: string,
): FixturePractical {
  const id = `practical-fixture-${String.fromCharCode(97 + index)}`;
  return {
    id,
    field,
    level,
    moduleSlug,
    title: {
      en: 'Photograph a closed cover and write a short record',
      ar: 'صوّر غطاءً مغلقًا واكتب سجلًا قصيرًا',
    },
    description: {
      en: 'I want to record what I can see safely in my home from a distance.',
      ar: 'أريد أن أسجّل ما أراه بأمان في بيتي من مسافة.',
    },
    instructions: {
      en: ['Look at the closed cover from a safe distance and write down what you see.'],
      ar: ['انظر إلى الغطاء المغلق من مسافة آمنة وسجّل ما تراه.'],
    },
    requiredPhotos: {
      en: ['A photo of the closed cover from a safe distance'],
      ar: ['صورة للغطاء المغلق من مسافة آمنة'],
    },
    markingList: {
      en: [
        'The cover is clearly photographed.',
        'The notes describe what is visible.',
        'The record confirms nothing was touched.',
      ],
      ar: [
        'الغطاء مصوّر بوضوح.',
        'تصف الملاحظات ما هو ظاهر.',
        'يؤكد السجل عدم لمس أي شيء.',
      ],
    },
  };
}

function makeMinimalContent(
  prefix: string,
  options: {
    field: string;
    level: 1 | 2;
    moduleSlug: string;
    moduleTitle: { en: string; ar: string };
  },
): { dir: string; practicals: FixturePractical[] } {
  const dir = tempDir(prefix);
  const practicals = Array.from({ length: 20 }, (_, index) =>
    makePractical(index, options.field, options.level, options.moduleSlug),
  );
  writeJson(path.join(dir, 'courses.json'), {
    version: 1,
    categories: [
      {
        slug: options.field,
        levels: [
          {
            level: options.level,
            modules: [
              {
                slug: options.moduleSlug,
                title: options.moduleTitle,
                summary: { en: 'A safe fixture module.', ar: 'وحدة اختبار آمنة.' },
                lessons: [
                  {
                    slug: 'fixture-lesson',
                    title: { en: 'Fixture lesson', ar: 'درس تجريبي' },
                    objectives: [
                      { en: 'First fixture objective', ar: 'الهدف الأول' },
                      { en: 'Second fixture objective', ar: 'الهدف الثاني' },
                    ],
                    requires: [],
                    minutes: 10,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });
  writeJson(path.join(dir, 'dangerous-topics.json'), {
    version: 1,
    fields: {},
    modules: [],
  });
  writeJson(path.join(dir, 'practicals.json'), { version: 1, practicals });
  return { dir, practicals };
}

describe('senior academy final content checks edge cases', () => {
  it('catches each scanClaims-only lesson claim and allows ordinary counts', () => {
    const cases: Array<{ text: string; hit: boolean; label?: RegExp }> = [
      { text: ' Set the gap to 0.8 mm.', hit: true, label: /0\.8 mm/ },
      { text: ' Use an M8 bolt.', hit: true, label: /M8/ },
      { text: ' A 13 mm socket fits here.', hit: true, label: /13 mm/ },
      { text: ' Cut a 3/4 inch pipe to length.', hit: true, label: /3\/4 inch/ },
      { text: ' Fit a PN10 pipe.', hit: true, label: /PN10/ },
      { text: ' Use 1.5 mm² cable.', hit: true, label: /1\.5 mm²/ },
      {
        text: ' Set the valve clearance to 0.03 in.',
        hit: true,
        label: /0\.03 in/,
      },
      {
        text: ' Use 3 steps for 2 people; Step 2 of 5 lasts 10 minutes.',
        hit: false,
      },
    ];
    const dir = copyFixture('senior-claims-examples-');
    const englishFile = path.join(
      dir,
      'lessons',
      'plumbing',
      'fixture-water-awareness.en.json',
    );
    const baseIntro = readJson<LessonContent>(englishFile).intro;
    for (const item of cases) {
      editLesson(dir, 'en', (lesson) => {
        lesson.intro = `${baseIntro}${item.text}`;
      });
      const result = checkAcademyContent(dir);
      expect(result.ok, item.text).toBe(!item.hit);
      if (item.hit) {
        expect(
          result.issues.some((issue) => /unsupported numeric claim/i.test(issue.reason)),
          item.text,
        ).toBe(true);
        if (item.label) {
          expect(
            result.issues.some((issue) => item.label!.test(issue.reason)),
            item.text,
          ).toBe(true);
        }
      }
    }
    // Clear the last ordinary sentence before the next assertion.
    editLesson(dir, 'en', (lesson) => {
      lesson.intro = baseIntro;
    });
  });

  it('catches Arabic-Indic digits in a lesson claim', () => {
    const dir = copyFixture('senior-claims-arabic-');
    editLesson(dir, 'ar', (lesson) => {
      lesson.intro += ' شد بعزم ٢٥ نيوتن متر.';
    });
    const result = checkAcademyContent(dir);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => /٢٥ نيوتن متر/.test(issue.reason))).toBe(true);
  });

  it('fails a new high-risk hands-on exercise and gives both language files the same error', () => {
    const dir = copyFixture('senior-safety-high-');
    editLesson(dir, 'en', (lesson) => {
      lesson.exercise.title = 'Replace the brake pads on the car';
      lesson.exercise.steps = ['Replace the brake pads and bleed the brake line.'];
    });
    const result = checkAcademyContent(dir);
    expect(result.ok).toBe(false);
    const safetyIssues = result.issues.filter((issue) =>
      /Exercise at risk level/.test(issue.reason),
    );
    expect(safetyIssues.some((issue) => issue.file.endsWith('.en.json'))).toBe(true);
    expect(safetyIssues.some((issue) => issue.file.endsWith('.ar.json'))).toBe(true);
    expect(safetyIssues.every((issue) => issue.severity === 'error')).toBe(true);
  });

  it('keeps the high-risk exercise warning for a pre-existing legacy slug instead of an error', () => {
    const dir = copyFixture('senior-safety-legacy-');
    const coursesFile = path.join(dir, 'courses.json');
    const courses = readJson<{
      categories: Array<{
        levels: Array<{ modules: Array<{ lessons: Array<{ slug: string }> }> }>;
      }>;
    }>(coursesFile);
    courses.categories[0]!.levels[0]!.modules[0]!.lessons[0]!.slug =
      'auto-workshop-safety';
    writeJson(coursesFile, courses);
    editLesson(dir, 'en', (lesson) => {
      lesson.exercise.title = 'Replace the brake pads on the car';
      lesson.exercise.steps = ['Replace the brake pads and bleed the brake line.'];
    });
    for (const locale of ['en', 'ar'] as const) {
      const folder = path.join(dir, 'lessons', 'plumbing');
      fs.renameSync(
        path.join(folder, `fixture-water-awareness.${locale}.json`),
        path.join(folder, `auto-workshop-safety.${locale}.json`),
      );
    }
    const result = checkAcademyContent(dir);
    expect(result.ok).toBe(true);
    const safetyIssues = result.issues.filter((issue) =>
      /Exercise at risk level/.test(issue.reason),
    );
    expect(safetyIssues).toHaveLength(2);
    expect(safetyIssues.every((issue) => issue.severity === 'warning')).toBe(true);
  });

  it('rejects an electrical practical whose marking list asks for hands-on work', () => {
    const fixture = makeMinimalContent('senior-practical-marking-', {
      field: 'electrical',
      level: 1,
      moduleSlug: 'elec-fixture-module',
      moduleTitle: { en: 'Electrical fixture module', ar: 'وحدة كهربائية' },
    });
    expect(checkAcademyContent(fixture.dir).ok).toBe(true);
    fixture.practicals[0]!.markingList.en[0] =
      'The learner removes the breaker cover and replaces the fuse.';
    writeJson(path.join(fixture.dir, 'practicals.json'), {
      version: 1,
      practicals: fixture.practicals,
    });
    const result = checkAcademyContent(fixture.dir);
    expect(result.ok).toBe(false);
    expect(
      result.issues.some((issue) =>
        /observe-and-record/i.test(issue.reason),
      ),
    ).toBe(true);
  });

  it('rejects an electrical practical whose required photo asks for hands-on work', () => {
    const fixture = makeMinimalContent('senior-practical-photos-', {
      field: 'electrical',
      level: 1,
      moduleSlug: 'elec-fixture-module',
      moduleTitle: { en: 'Electrical fixture module', ar: 'وحدة كهربائية' },
    });
    expect(checkAcademyContent(fixture.dir).ok).toBe(true);
    fixture.practicals[0]!.requiredPhotos.en[0] =
      'A photo of you removing the fuse from the breaker.';
    writeJson(path.join(fixture.dir, 'practicals.json'), {
      version: 1,
      practicals: fixture.practicals,
    });
    const result = checkAcademyContent(fixture.dir);
    expect(result.ok).toBe(false);
    expect(
      result.issues.some((issue) => /observe-and-record/i.test(issue.reason)),
    ).toBe(true);
  });

  it('rejects a gas practical that tells the learner to open the gas valve', () => {
    const fixture = makeMinimalContent('senior-practical-gas-', {
      field: 'plumbing',
      level: 2,
      moduleSlug: 'plumb-l2-gas-water-heaters',
      moduleTitle: {
        en: 'Gas water heaters',
        ar: 'سخانات المياه الغازية',
      },
    });
    expect(checkAcademyContent(fixture.dir).ok).toBe(true);
    fixture.practicals[0]!.instructions.en[0] =
      'Open the gas valve and light the pilot burner.';
    writeJson(path.join(fixture.dir, 'practicals.json'), {
      version: 1,
      practicals: fixture.practicals,
    });
    const result = checkAcademyContent(fixture.dir);
    expect(result.ok).toBe(false);
    expect(
      result.issues.some((issue) => /observe-and-record/i.test(issue.reason)),
    ).toBe(true);
  });

  it('covers every level 1-2 module in the five launch fields with two practicals', () => {
    const contentRoot = path.join(process.cwd(), 'content', 'academy');
    const allowedFields = [
      'automotive',
      'plumbing',
      'appliances',
      'electrical',
      'agriculture',
    ];
    type Outline = {
      categories: Array<{
        slug: string;
        levels: Array<{
          level: number;
          modules: Array<{ slug: string; title: { en: string; ar: string } }>;
        }>;
      }>;
    };
    const outline = readJson<Outline>(path.join(contentRoot, 'courses.json'));
    const byField = new Map(
      outline.categories.map((category) => [category.slug, category]),
    );
    const syllabusDir = path.join(contentRoot, 'syllabus');
    for (const name of fs.readdirSync(syllabusDir)) {
      if (!name.endsWith('.json')) continue;
      const parsed = readJson<Outline>(path.join(syllabusDir, name));
      for (const category of parsed.categories) {
        byField.set(category.slug, category);
      }
    }
    const modules = new Map(
      [...byField.values()].flatMap((category) =>
        category.levels
          .filter((level) => level.level <= 2)
          .flatMap((level) =>
            level.modules.map((courseModule) => [
              courseModule.slug,
              { field: category.slug, level: level.level },
            ] as const),
          ),
      ),
    );
    const expectedModules = [...modules.entries()].filter(([, info]) =>
      allowedFields.includes(info.field),
    );
    // At least the 28 launch modules of task 21; a later syllabus file can add level 1-2
    // modules, each with two practicals (review of PR #4).
    expect(expectedModules.length).toBeGreaterThanOrEqual(28);
    const practicals = readJson<{ practicals: FixturePractical[] }>(
      path.join(contentRoot, 'practicals.json'),
    ).practicals;
    expect(practicals.length).toBe(expectedModules.length * 2);
    for (const [slug, info] of expectedModules) {
      const matching = practicals.filter((item) => item.moduleSlug === slug);
      expect(matching, slug).toHaveLength(2);
      for (const practical of matching) {
        expect(practical.field, practical.id).toBe(info.field);
        expect(practical.level, practical.id).toBe(info.level);
        expect(practical.requiredPhotos.en.length, practical.id).toBe(
          practical.requiredPhotos.ar.length,
        );
        expect(practical.markingList.en.length, practical.id).toBeGreaterThanOrEqual(3);
        expect(practical.markingList.en.length, practical.id).toBeLessThanOrEqual(5);
      }
    }
    for (const practical of practicals) {
      expect(modules.has(practical.moduleSlug), practical.id).toBe(true);
      expect(allowedFields).toContain(practical.field);
    }
  });

  it('passes on the actual practicals file with no errors and only legacy exercise warnings', () => {
    const result = checkAcademyContent(path.join(process.cwd(), 'content', 'academy'));
    expect(result.ok).toBe(true);
    expect(
      result.issues.filter(
        (issue) =>
          issue.severity === 'error' && issue.file === 'practicals.json',
      ),
    ).toEqual([]);
    const safetyWarnings = result.issues.filter(
      (issue) =>
        issue.severity === 'warning' &&
        /Exercise at risk level/.test(issue.reason),
    );
    expect(safetyWarnings.length).toBeGreaterThan(0);
  });
});
