import type { CriticFieldReport } from './critic-types';

export function extractQuizQuestions(content: Record<string, unknown>): Array<{
  id: string;
  question: string;
  options: string[];
  answer: number;
}> {
  const quiz = content.quiz;
  if (!Array.isArray(quiz)) return [];
  const result: Array<{
    id: string;
    question: string;
    options: string[];
    answer: number;
  }> = [];
  for (const raw of quiz) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    if (
      typeof item.id === 'string' &&
      typeof item.question === 'string' &&
      Array.isArray(item.options) &&
      item.options.every((option): option is string => typeof option === 'string') &&
      typeof item.answer === 'number'
    ) {
      result.push({
        id: item.id,
        question: item.question,
        options: item.options,
        answer: item.answer,
      });
    }
  }
  return result;
}

function formatUsd(micros: number): string {
  return `$${(micros / 1_000_000).toFixed(4)}`;
}

export function renderCriticMarkdown(report: CriticFieldReport): string {
  const lines: string[] = [];
  lines.push(`# Academy critic: ${report.field}`);
  lines.push('');
  lines.push(`- Lessons reviewed: ${report.lessons.length}`);
  lines.push(`- Calls: ${report.calls}`);
  lines.push(`- Cost: ${formatUsd(report.spentMicros)} of ${formatUsd(report.maxMicros)}`);
  lines.push(`- Stopped at cap: ${report.stoppedAtCap ? 'yes' : 'no'}`);
  if (report.errors.length > 0) {
    lines.push('- Errors:');
    for (const error of report.errors) lines.push(`  - ${error}`);
  }
  lines.push('');
  for (const lesson of report.lessons) {
    lines.push(`## ${lesson.slug} (${lesson.locale})`);
    lines.push('');
    lines.push(`- Title: ${lesson.title}`);
    lines.push(`- Level: ${lesson.level}`);
    lines.push('');
    if (lesson.error) {
      lines.push(`- Error: ${lesson.error}`);
      lines.push('');
    }
    lines.push('### Findings');
    if (lesson.findings.length === 0) {
      lines.push('- None');
    } else {
      for (const finding of lesson.findings) {
        lines.push(
          `- [${finding.severity}] ${finding.category}: "${finding.quote}" — ${finding.explanation}`,
        );
        if (finding.suggestion) lines.push(`  - Suggestion: ${finding.suggestion}`);
      }
    }
    if (lesson.droppedFindings > 0) {
      lines.push(`- Dropped ${lesson.droppedFindings} finding(s) with a quote not found in the lesson.`);
    }
    lines.push('');
    lines.push('### Quiz');
    if (lesson.quiz.length === 0) {
      lines.push('- No quiz questions.');
    } else {
      for (const answer of lesson.quiz) {
        const verdict =
          answer.correct === null
            ? 'not answered'
            : answer.correct
              ? 'correct'
              : 'incorrect';
        lines.push(
          `- ${answer.questionId}: selected ${answer.selectedIndex ?? 'none'} (${verdict})`,
        );
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}
