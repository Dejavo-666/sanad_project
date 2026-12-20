import fs from 'node:fs';
import path from 'node:path';
import { gte, eq, sql } from 'drizzle-orm';
import type { z } from 'zod';
import type { Db } from '@/db/client';
import { aiCalls } from '@/db/schema';
import { estimateGenerateCostMicros } from '@/server/ai/pricing';
import type { AiPart } from '@/server/ai/types';
import {
  criticQuizResultSchema,
  criticResultSchema,
  type CriticFieldReport,
  type CriticLessonReport,
  type CriticRunResult,
  type RunCriticOptions,
} from './critic-types';
import {
  buildCriticQuizSystemPrompt,
  buildCriticQuizUserPrompt,
  buildCriticSystemPrompt,
  buildCriticUserPrompt,
} from './critic-prompts';
import {
  filterCriticFindings,
  normalizeFindings,
  normalizeQuizAnswers,
} from './critic-text';
import { discoverCriticLessons } from './critic-lessons';
import { extractQuizQuestions, renderCriticMarkdown } from './critic-report';

function localDayStart(now: Date): Date {
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0,
  );
}

async function sumCriticActualMicros(db: Db): Promise<number> {
  const rows = await db
    .select({
      total: sql<string>`coalesce(sum(${aiCalls.costMicros}), 0)`,
    })
    .from(aiCalls)
    .where(eq(aiCalls.purpose, 'academy.critic'));
  const value = Number(rows[0]?.total ?? 0);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

async function sumTodayMicros(db: Db): Promise<number> {
  const rows = await db
    .select({
      total: sql<string>`coalesce(sum(${aiCalls.costMicros}), 0)`,
    })
    .from(aiCalls)
    .where(gte(aiCalls.createdAt, localDayStart(new Date())));
  const value = Number(rows[0]?.total ?? 0);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export async function runAcademyCritic(
  options: RunCriticOptions,
): Promise<CriticRunResult> {
  const maxUsd = options.maxUsd;
  if (!Number.isFinite(maxUsd) || maxUsd <= 0) {
    throw new Error('--max-usd must be a positive number.');
  }
  const maxMicros = Math.max(0, Math.round(maxUsd * 1_000_000));
  const model = options.model ?? process.env.AI_MODEL_MAIN ?? 'gemini-4-hydrogen';
  const lessons = discoverCriticLessons(options.contentDir, options.field);

  const fieldsPresent = Array.from(
    new Set(lessons.map((lesson) => lesson.field)),
  );
  const fieldNames =
    options.field !== undefined && options.field !== null
      ? [options.field]
      : fieldsPresent;

  let spentMicros = 0;
  let totalCalls = 0;
  let stoppedAtCap = false;
  const allErrors: string[] = [];
  const fieldReports: CriticFieldReport[] = [];

  const actualBaseline = options.db ? await sumCriticActualMicros(options.db) : 0;
  let actualChargedTotal = 0;

  const chargeForCall = async (estimatedMicros: number): Promise<void> => {
    if (options.db) {
      const currentActual = await sumCriticActualMicros(options.db);
      const delta = Math.max(0, currentActual - actualBaseline);
      const newActual = delta - actualChargedTotal;
      if (newActual > 0) {
        spentMicros += newActual;
        actualChargedTotal += newActual;
        return;
      }
    }
    if (options.chargeEstimated !== false) {
      spentMicros += estimatedMicros;
    }
  };

  const runCall = async <T>(
    schema: z.ZodType<T>,
    system: string,
    parts: AiPart[],
    maxOutputTokens: number,
  ): Promise<{ ok: true; data: T; estimate: number } | { ok: false; reason: string }> => {
    const estimatedMicros = estimateGenerateCostMicros({
      model,
      system,
      parts,
      maxOutputTokens,
    });
    if (spentMicros + estimatedMicros > maxMicros) {
      stoppedAtCap = true;
      return { ok: false, reason: 'cap' };
    }
    let budgetUsd: number | undefined;
    if (options.db) {
      const todaySpent = await sumTodayMicros(options.db);
      const remainingMicros = Math.max(0, maxMicros - spentMicros);
      budgetUsd = (todaySpent + remainingMicros) / 1_000_000;
    } else {
      budgetUsd = maxUsd;
    }
    const ctx = {
      userId: null,
      purpose: 'academy.critic',
      budgetUsd,
    };
    totalCalls += 1;
    try {
      const data = await options.ai.generate(ctx, {
        schema,
        system,
        parts,
        maxOutputTokens,
      });
      await chargeForCall(estimatedMicros);
      return { ok: true, data, estimate: estimatedMicros };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);
      allErrors.push(message);
      return { ok: false, reason: message };
    }
  };

  for (const fieldName of fieldNames) {
    const fieldLessons = lessons.filter((lesson) => lesson.field === fieldName);
    const fieldReport: CriticFieldReport = {
      field: fieldName,
      outputPath: path.join(options.dataDir, 'academy-critic', `${fieldName}.md`),
      lessons: [],
      calls: 0,
      stoppedAtCap: false,
      spentMicros: 0,
      maxMicros,
      errors: [],
    };
    let fieldCalls = 0;
    let fieldStopped = false;

    for (const lesson of fieldLessons) {
      if (stoppedAtCap) break;
      const lessonReport: CriticLessonReport = {
        slug: lesson.slug,
        locale: lesson.locale,
        title: lesson.title[lesson.locale],
        level: lesson.level,
        findings: [],
        droppedFindings: 0,
        quiz: [],
        calls: 0,
        error: null,
      };
      const title = lesson.title[lesson.locale];
      const findingsPrompt = buildCriticUserPrompt({
        slug: lesson.slug,
        locale: lesson.locale,
        level: lesson.level,
        title,
        content: lesson.content,
      });
      const findingsParts: AiPart[] = [
        { kind: 'text', text: findingsPrompt },
      ];
      const findingsCall = await runCall(
        criticResultSchema,
        buildCriticSystemPrompt(lesson.locale),
        findingsParts,
        2048,
      );
      if (!findingsCall.ok) {
        if (findingsCall.reason === 'cap') {
          fieldStopped = true;
          stoppedAtCap = true;
          break;
        }
        lessonReport.error = findingsCall.reason;
        fieldReport.errors.push(`${lesson.slug} (${lesson.locale}): ${findingsCall.reason}`);
        fieldReport.lessons.push(lessonReport);
        continue;
      }
      lessonReport.calls += 1;
      fieldCalls += 1;
      const normalized = normalizeFindings(findingsCall.data);
      const kept = filterCriticFindings(normalized, lesson.content);
      lessonReport.findings = kept;
      lessonReport.droppedFindings = normalized.length - kept.length;

      const questions = extractQuizQuestions(lesson.content);
      if (questions.length > 0) {
        const quizPrompt = buildCriticQuizUserPrompt({
          slug: lesson.slug,
          locale: lesson.locale,
          questions: questions.map((question) => ({
            id: question.id,
            question: question.question,
            options: question.options,
          })),
        });
        const quizParts: AiPart[] = [{ kind: 'text', text: quizPrompt }];
        const quizCall = await runCall(
          criticQuizResultSchema,
          buildCriticQuizSystemPrompt(lesson.locale),
          quizParts,
          1024,
        );
        if (!quizCall.ok) {
          if (quizCall.reason === 'cap') {
            fieldReport.lessons.push(lessonReport);
            fieldStopped = true;
            stoppedAtCap = true;
            break;
          }
          lessonReport.error = lessonReport.error
            ? `${lessonReport.error}; ${quizCall.reason}`
            : quizCall.reason;
          fieldReport.errors.push(`${lesson.slug} (${lesson.locale}) quiz: ${quizCall.reason}`);
        } else {
          lessonReport.calls += 1;
          fieldCalls += 1;
          const answers = normalizeQuizAnswers(quizCall.data);
          const byQuestion = new Map<string, number>();
          for (const answer of answers) byQuestion.set(answer.questionId, answer.selectedIndex);
          lessonReport.quiz = questions.map((question) => {
            const selected = byQuestion.get(question.id) ?? null;
            return {
              questionId: question.id,
              selectedIndex: selected,
              correct:
                selected === null
                  ? null
                  : selected >= 0 &&
                      selected < question.options.length &&
                      selected === question.answer,
              correctAnswerIndex: question.answer,
            };
          });
        }
      }
      fieldReport.lessons.push(lessonReport);
    }

    fieldReport.calls = fieldCalls;
    fieldReport.stoppedAtCap = fieldStopped || stoppedAtCap;
    fieldReport.spentMicros = spentMicros;
    fs.mkdirSync(path.dirname(fieldReport.outputPath), { recursive: true });
    fs.writeFileSync(fieldReport.outputPath, renderCriticMarkdown(fieldReport), 'utf8');
    fieldReports.push(fieldReport);
  }

  return {
    fields: fieldReports,
    files: fieldReports.map((report) => ({
      field: report.field,
      path: report.outputPath,
    })),
    calls: totalCalls,
    stoppedAtCap,
    spentMicros,
    maxMicros,
    errors: allErrors,
  };
}
