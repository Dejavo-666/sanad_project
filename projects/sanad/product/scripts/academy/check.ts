import path from 'node:path';
import { checkAcademyContent } from '../../src/modules/academy/content-checks';
import {
  briefHash,
  checkPictureManifests,
  lessonPictureSlots,
  picturesRoot,
  readPictureManifests,
} from '../../src/modules/academy/pictures';
import { reviewSample } from '../../src/modules/academy/sample';
import {
  readAcademyLessonLocations,
  readEnglishLessonContent,
} from './picture-queue';

function parseLevels(raw: string | undefined): number[] | undefined {
  if (!raw) return undefined;
  const range = /^([1-4])(?:-([1-4]))?$/.exec(raw);
  if (!range || !range[1]) throw new Error('Levels must be one level or a range such as 1-2.');
  const start = Number(range[1]);
  const end = Number(range[2] ?? range[1]);
  if (end < start) throw new Error('Level range must run from lower to higher.');
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

async function main(): Promise<void> {
  const positional: string[] = [];
  let levels: number[] | undefined;
  for (let index = 2; index < process.argv.length; index += 1) {
    const argument = process.argv[index]!;
    if (argument === '--levels') levels = parseLevels(process.argv[++index]);
    else if (argument.startsWith('--levels=')) levels = parseLevels(argument.slice('--levels='.length));
    else if (argument.startsWith('--')) throw new Error(`Unknown option "${argument}".`);
    else positional.push(argument);
  }
  if (positional.length > 1) throw new Error('Usage: npx tsx scripts/academy/check.ts [field] [--levels 1-2]');
  const field = positional[0];
  const dir = path.resolve(process.cwd(), 'content', 'academy');
  const result = checkAcademyContent(dir, { field, levels });
  const root = picturesRoot();
  const lessonsRoot = path.join(dir, 'lessons');
  const pictureErrors = await checkPictureManifests(root, lessonsRoot);
  const manifestFiles = readPictureManifests(root);

  console.log(`Academy content check${field ? `: ${field}` : ': all fields'}${levels ? `, levels ${levels.join(', ')}` : ''}`);
  for (const issue of result.issues) {
    console.log(`${issue.severity === 'error' ? 'FAIL' : 'WARN'} ${issue.file}: ${issue.reason}`);
  }
  for (const error of pictureErrors) {
    console.log(`FAIL pictures/${error}`);
  }
  const located = readAcademyLessonLocations(dir).filter(
    (location) =>
      (!field || location.field === field) && (!levels || levels.includes(location.level)),
  );
  const fieldSlugs = [...new Set(located.map((location) => location.field))];
  if (field && fieldSlugs.length === 0) fieldSlugs.push(field);
  for (const fieldSlug of fieldSlugs) {
    const lessonBriefs = new Map<string, Map<string, string>>();
    let slots = 0;
    for (const location of located.filter((item) => item.field === fieldSlug)) {
      const content = readEnglishLessonContent(lessonsRoot, location.field, location.outline.slug);
      if (!content) continue;
      const slotList = lessonPictureSlots(content);
      slots += slotList.length;
      lessonBriefs.set(
        location.outline.slug,
        new Map(slotList.map((slot) => [slot.slot, slot.brief])),
      );
    }
    let made = 0;
    let stale = 0;
    for (const manifestFile of manifestFiles) {
      if (manifestFile.field !== fieldSlug || !manifestFile.manifest) continue;
      const briefs = lessonBriefs.get(manifestFile.lessonSlug);
      if (!briefs) continue;
      for (const entry of manifestFile.manifest.pictures) {
        const brief = briefs.get(entry.slot);
        if (brief === undefined) continue;
        if (briefHash(brief) === entry.brief) made += 1;
        else stale += 1;
      }
    }
    console.log(`pictures: ${made} of ${slots} slots, ${stale} stale (${fieldSlug})`);
  }
  const errorCount =
    result.issues.filter((issue) => issue.severity === 'error').length +
    pictureErrors.length;
  const warningCount = result.issues.filter((issue) => issue.severity === 'warning').length;
  console.log(`${result.ok && pictureErrors.length === 0 ? 'PASS' : 'FAIL'}: ${errorCount} error(s), ${warningCount} warning(s).`);
  console.log(`Not written yet: ${result.notWrittenYet.count} lesson(s).`);
  const sample = reviewSample(result);
  console.log(`Review sample: ${sample.length} lesson(s).`);
  for (const item of sample) {
    console.log(`- ${item.field}/${item.slug} (${item.locale}, level ${item.level}, ${item.reason})`);
  }
  if (!result.ok || pictureErrors.length > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  process.stderr.write(
    `Academy content check failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
