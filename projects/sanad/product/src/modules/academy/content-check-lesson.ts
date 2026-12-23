import type { LessonContent } from './types';
import type { AllowedNumber } from '@/modules/claims/scan';
import type {
  AcademyContentIssue,
  LessonLocation,
  LessonPair,
} from './content-check-types';
import {
  checkClaims,
  collectStrings,
  countLessonWords,
  dangerForLesson,
  sentenceCount,
  type DangerConfig,
} from './content-check-syllabus';
import {
  collectLessonPictureEntries,
  containsForbiddenPictureWord,
  hasDimension,
  pictureStepKey,
  pictureTextLength,
} from './content-check-pictures';
import { containsPhrase, error, warning } from './content-check-utils';
import { checkQuizBalance } from './content-check-quiz';

export function checkLessonContent(
  content: LessonContent,
  file: string,
  locale: 'en' | 'ar',
  location: LessonLocation,
  danger: DangerConfig,
  allowUploads: boolean,
  issues: AcademyContentIssue[],
  allowedNumbers: readonly AllowedNumber[] = [],
): void {
  const extra = { field: location.field, slug: location.outline.slug, level: location.level };
  if (locale === 'en') {
    const words = countLessonWords(content);
    if (words < 800 || words > 1400) error(issues, file, `English body must contain 800-1400 words (found ${words}).`, extra);
  }
  if (location.outline.requires.length > 0) {
    const sentences = sentenceCount(content.recap);
    if (!content.recap.trim() || sentences < 2 || sentences > 4) {
      error(issues, file, `Recap must contain 2-4 sentences for ${location.outline.requires.length} prerequisite lesson(s).`, extra);
    }
  } else if (content.recap.trim()) {
    error(issues, file, 'Recap must be empty when the lesson has no prerequisites.', extra);
  }
  if (content.objectiveBlocks.length !== location.outline.objectives.length) {
    error(issues, file, `Expected one objectiveBlocks entry per objective (${location.outline.objectives.length}), found ${content.objectiveBlocks.length}.`, extra);
  }
  content.objectiveBlocks.forEach((blockIndex, objectiveIndex) => {
    if (blockIndex >= content.blocks.length) error(issues, file, `Objective ${objectiveIndex + 1} maps to missing block ${blockIndex}.`, extra);
  });
  if (!content.blocks.some((block) => block.type === 'terms')) error(issues, file, 'Lesson must include a terms block.', extra);
  const diagrams = content.blocks.filter((block) => block.type === 'diagram');
  if (diagrams.length === 0) error(issues, file, 'Lesson must include at least one diagram.', extra);
  if (diagrams.some((block) => block.type === 'diagram' && hasDimension(block.spec))) error(issues, file, 'Lesson diagrams may not use dimension specs, including inside compare diagrams.', extra);
  if (content.quiz.length < 5 || content.quiz.length > 6) error(issues, file, `Quiz must contain 5-6 questions (found ${content.quiz.length}).`, extra);
  for (const question of content.quiz) {
    if (question.options.length < 3 || question.options.length > 4) error(issues, file, `Quiz question "${question.id}" must have 3-4 options.`, extra);
    const normalized = question.options.map((option) => option.trim().toLocaleLowerCase());
    if (new Set(normalized).size !== normalized.length) error(issues, file, `Quiz question "${question.id}" has duplicate options.`, extra);
  }
  if (content.quiz.length > 0 && new Set(content.quiz.map((question) => question.answer)).size === 1) error(issues, file, 'Quiz answer positions must not all be the same.', extra);
  checkQuizBalance(content.quiz, file, issues, extra);

  const pictureEntries = collectLessonPictureEntries(content);
  if (pictureEntries.length < 2 || pictureEntries.length > 6) {
    error(issues, file, `Lesson must contain 2-6 pictures in all (found ${pictureEntries.length}).`, extra);
  }
  for (const entry of pictureEntries) {
    const briefLength = pictureTextLength(entry.picture.brief);
    if (briefLength < 20 || briefLength > 300) {
      error(issues, file, `Picture brief at ${entry.path} must contain 20-300 characters (found ${briefLength}).`, extra);
    }
    const altLength = pictureTextLength(entry.picture.alt);
    if (altLength < 5 || altLength > 150) {
      error(issues, file, `Picture alt text at ${entry.path} must contain 5-150 characters (found ${altLength}).`, extra);
    }
    if (entry.caption !== undefined) {
      const captionLength = pictureTextLength(entry.caption);
      if (captionLength > 200) {
        error(issues, file, `Image caption at blocks[${entry.blockIndex}] must contain 0-200 characters (found ${captionLength}).`, extra);
      }
    }
    if (!allowUploads) {
      if (entry.picture.uploadId !== undefined) {
        error(issues, file, `Lesson file must not contain uploadId at ${entry.path}.`, extra);
      }
      if (entry.picture.credit !== undefined) {
        error(issues, file, `Lesson file must not contain credit at ${entry.path}.`, extra);
      }
    } else if (entry.picture.uploadId !== undefined && !entry.picture.credit) {
      error(issues, file, `Picture with uploadId must include credit at ${entry.path}.`, extra);
    }
    const forbidden = containsForbiddenPictureWord(entry.picture.brief);
    if (forbidden) {
      warning(issues, file, `Picture brief at ${entry.path} should not ask for text, numbers, brands or logos (found "${forbidden}").`, extra);
    }
  }
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'video') {
      if (!allowUploads) {
        error(issues, file, `Lesson file must not contain uploadId at blocks[${blockIndex}] (video block).`, extra);
      }
      return;
    }
    if (block.type !== 'steps' && block.type !== 'order') {
      return;
    }
    const pictures = block.pictures ?? [];
    const seenSteps = new Set<number>();
    for (const stepPicture of pictures) {
      if (!Number.isInteger(stepPicture.step)) {
        error(issues, file, `Picture step at blocks[${blockIndex}] must be a whole number.`, extra);
      } else if (stepPicture.step < 0 || stepPicture.step >= block.items.length) {
        error(issues, file, `Picture step ${stepPicture.step} at blocks[${blockIndex}] points to a missing item (block has ${block.items.length} items).`, extra);
      }
      if (seenSteps.has(stepPicture.step)) {
        error(issues, file, `At most one picture is allowed per step at blocks[${blockIndex}] step ${stepPicture.step}.`, extra);
      }
      seenSteps.add(stepPicture.step);
    }
    if (block.items.length >= 3 && pictures.length === 0) {
      warning(issues, file, `Steps or order block at blocks[${blockIndex}] with ${block.items.length} items should include at least one step picture.`, extra);
    }
  });

  checkClaims(content, file, issues, extra, allowedNumbers);
  const dangerVerbs = dangerForLesson(danger, location);
  if (dangerVerbs.length > 0) {
    for (const entry of collectStrings(content.exercise)) {
      const hit = dangerVerbs.find((verb) => containsPhrase(entry.text, verb));
      if (hit) error(issues, file, `Hands-on verb "${hit}" is not allowed in this dangerous field/module exercise at ${entry.path}; use watching or explaining only.`, extra);
    }
  }
}

export function checkLanguagePair(pair: LessonPair, file: string, issues: AcademyContentIssue[], extra: Partial<AcademyContentIssue>): void {
  const en = pair.en;
  const ar = pair.ar;
  if (!en || !ar) return;
  if (en.objectiveBlocks.join(',') !== ar.objectiveBlocks.join(',')) error(issues, file, 'English and Arabic objectiveBlocks differ.', extra);
  if (en.blocks.length !== ar.blocks.length) error(issues, file, 'English and Arabic block counts differ.', extra);
  for (let index = 0; index < Math.min(en.blocks.length, ar.blocks.length); index += 1) {
    const enBlock = en.blocks[index];
    const arBlock = ar.blocks[index];
    if (enBlock?.type !== arBlock?.type) error(issues, file, `English and Arabic block type differs at index ${index}.`, extra);
    if (
      enBlock &&
      arBlock &&
      (enBlock.type === 'steps' || enBlock.type === 'order') &&
      (arBlock.type === 'steps' || arBlock.type === 'order')
    ) {
      const enSteps = pictureStepKey(enBlock);
      const arSteps = pictureStepKey(arBlock);
      if (enSteps !== arSteps) {
        error(
          issues,
          file,
          `English and Arabic picture places differ at block ${index} (step pictures: ${enSteps || 'none'} vs ${arSteps || 'none'}); pictures must be in the same places.`,
          extra,
        );
      }
    }
  }
  if (en.quiz.length !== ar.quiz.length) error(issues, file, 'English and Arabic quiz question counts differ.', extra);
  for (let index = 0; index < Math.min(en.quiz.length, ar.quiz.length); index += 1) {
    const left = en.quiz[index]!;
    const right = ar.quiz[index]!;
    if (left.options.length !== right.options.length) error(issues, file, `English and Arabic option counts differ for question ${index + 1}.`, extra);
    if (left.answer !== right.answer) error(issues, file, `English and Arabic answers differ for question ${index + 1}.`, extra);
  }
}
