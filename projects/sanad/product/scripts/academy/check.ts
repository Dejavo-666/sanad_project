import path from 'node:path';
import { checkAcademyContent } from '../../src/modules/academy/content-checks';
import { reviewSample } from '../../src/modules/academy/sample';

function parseLevels(raw: string | undefined): number[] | undefined {
  if (!raw) return undefined;
  const range = /^([1-4])(?:-([1-4]))?$/.exec(raw);
  if (!range || !range[1]) throw new Error('Levels must be one level or a range such as 1-2.');
  const start = Number(range[1]);
  const end = Number(range[2] ?? range[1]);
  if (end < start) throw new Error('Level range must run from lower to higher.');
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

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

console.log(`Academy content check${field ? `: ${field}` : ': all fields'}${levels ? `, levels ${levels.join(', ')}` : ''}`);
for (const issue of result.issues) {
  console.log(`${issue.severity === 'error' ? 'FAIL' : 'WARN'} ${issue.file}: ${issue.reason}`);
}
console.log(`${result.ok ? 'PASS' : 'FAIL'}: ${result.issues.filter((issue) => issue.severity === 'error').length} error(s), ${result.issues.filter((issue) => issue.severity === 'warning').length} warning(s).`);
console.log(`Not written yet: ${result.notWrittenYet.count} lesson(s).`);
const sample = reviewSample(result);
console.log(`Review sample: ${sample.length} lesson(s).`);
for (const item of sample) {
  console.log(`- ${item.field}/${item.slug} (${item.locale}, level ${item.level}, ${item.reason})`);
}
if (!result.ok) process.exitCode = 1;
