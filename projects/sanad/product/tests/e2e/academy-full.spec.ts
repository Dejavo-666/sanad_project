import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
};

type LessonFile = {
  blocks: Array<
    | {
        type: 'diagram';
        heading: string;
        spec: {
          type: string;
          boxes?: Array<{ id: string; label: string }>;
          nodes?: Array<{ id: string; label: string }>;
          parts?: Array<{ id: string; label: string }>;
          layers?: Array<{ id: string; label: string }>;
          sides?: Array<{ id: string; label: string }>;
          notes?: Record<string, string>;
        };
      }
    | { type: 'order'; heading: string; items: string[] }
    | { type: string }
  >;
  quiz: QuizQuestion[];
};

type SyllabusFile = {
  categories: Array<{
    levels: Array<{
      modules: Array<{
        slug: string;
        lessons: Array<{ slug: string }>;
      }>;
    }>;
  }>;
};

const LESSON_SLUG = 'auto-wheel-change-safety';
const MODULE_SLUG = 'auto-l2-brakes-cooling';

function readLesson(slug: string, locale: 'en' | 'ar'): LessonFile {
  return JSON.parse(
    fs.readFileSync(
      path.join(
        process.cwd(),
        'content',
        'academy',
        'lessons',
        'automotive',
        `${slug}.${locale}.json`,
      ),
      'utf8',
    ),
  ) as LessonFile;
}

function moduleLessonSlugs(): string[] {
  const syllabus = JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'content', 'academy', 'syllabus', 'automotive.json'),
      'utf8',
    ),
  ) as SyllabusFile;
  for (const category of syllabus.categories) {
    for (const level of category.levels) {
      for (const courseModule of level.modules) {
        if (courseModule.slug === MODULE_SLUG) {
          return courseModule.lessons.map((lesson) => lesson.slug);
        }
      }
    }
  }
  return [];
}

function diagramItems(lesson: LessonFile) {
  const block = lesson.blocks.find(
    (item): item is Extract<LessonFile['blocks'][number], { type: 'diagram' }> =>
      item.type === 'diagram',
  );
  if (!block) throw new Error('Lesson diagram block is missing.');
  const spec = block.spec;
  const items =
    spec.boxes ?? spec.nodes ?? spec.parts ?? spec.layers ?? spec.sides ?? [];
  if (items.length === 0) throw new Error('Lesson diagram has no items.');
  return { block, items };
}

async function expectAccessibleAndNoOverflow(page: Page) {
  const axeResults = await new AxeBuilder({ page }).analyze();
  const blocking = axeResults.violations.filter(
    (violation) =>
      violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(blocking).toEqual([]);
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}

async function arrangeOrderWithButtons(page: Page, count: number) {
  const orderList = page.getByTestId('order-list');
  for (let target = 0; target < count; target += 1) {
    let position = -1;
    const items = orderList.locator('li');
    for (let index = 0; index < count; index += 1) {
      const testId = await items.nth(index).getAttribute('data-testid');
      if (testId === `order-item-${target}`) {
        position = index;
        break;
      }
    }
    while (position > target) {
      await page.getByTestId(`order-move-up-${target}`).click();
      position -= 1;
    }
  }
}

for (const locale of ['en', 'ar'] as const) {
  test(`academy full flow: interactive lesson, quiz, and module test out in ${locale}`, async ({
    page,
  }) => {
    const isAr = locale === 'ar';
    await signUp(page, { locale });

    await page.goto(`/${locale}/academy`);
    const fieldCard = page.locator('[data-field-slug="automotive"]');
    await expect(fieldCard).toBeVisible();
    await fieldCard.getByRole('link').first().click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/academy/automotive$`));

    const levelTwoLesson = page.locator(
      `[data-course-slug="${MODULE_SLUG}"] [data-lesson-slug="${LESSON_SLUG}"] a`,
    );
    await expect(levelTwoLesson).toBeVisible();
    await levelTwoLesson.click();
    await expect(page).toHaveURL(
      new RegExp(`/${locale}/academy/lesson/${LESSON_SLUG}$`),
    );
    await expectAccessibleAndNoOverflow(page);

    const lesson = readLesson(LESSON_SLUG, locale);
    const { block: diagramBlock, items } = diagramItems(lesson);
    const firstItem = items[0]!;
    const firstNote = diagramBlock.spec.notes?.[firstItem.id];
    expect(firstNote).toBeTruthy();

    // Use the diagram by keyboard and check the part note appears.
    const partButton = page.getByTestId(`diagram-part-${firstItem.id}`);
    await expect(partButton).toHaveAttribute('aria-expanded', 'false');
    await partButton.focus();
    await page.keyboard.press('Enter');
    await expect(partButton).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId(`diagram-note-${firstItem.id}`)).toContainText(
      firstNote!,
    );
    await page.keyboard.press('Space');
    await expect(partButton).toHaveAttribute('aria-expanded', 'false');

    // Label the parts with buttons only.
    const labelParts = page.getByTestId('label-parts');
    await expect(labelParts).toBeVisible();
    for (const item of items) {
      await labelParts.getByTestId(`label-part-${item.id}`).click();
      await labelParts.getByTestId(`label-choice-${item.id}`).click();
    }
    await labelParts
      .getByRole('button', {
        name: isAr ? 'التحقق من التسميات' : 'Check labels',
      })
      .click();
    await expect(page.getByTestId('label-parts-feedback')).toContainText(
      isAr ? 'جميع التسميات صحيحة' : 'All labels are correct',
    );

    // Order the steps with the move buttons and check the order.
    const orderBlock = lesson.blocks.find(
      (item): item is Extract<LessonFile['blocks'][number], { type: 'order' }> =>
        item.type === 'order',
    );
    expect(orderBlock?.type).toBe('order');
    const orderItems = orderBlock!.items;
    await expect(page.getByTestId('order-list').locator('li')).toHaveCount(
      orderItems.length,
    );
    await arrangeOrderWithButtons(page, orderItems.length);
    await page
      .getByTestId('lesson-order')
      .getByRole('button', {
        name: isAr ? 'التحقق من الترتيب' : 'Check order',
      })
      .click();
    await expect(page.getByTestId('order-feedback')).toContainText(
      isAr ? 'الترتيب صحيح' : 'The order is correct',
    );

    // Pass the lesson quiz.
    const quizSection = page.getByTestId('lesson-quiz');
    for (const question of lesson.quiz) {
      const rightOptionText = question.options[question.answer];
      expect(rightOptionText).toBeTruthy();
      const card = quizSection.locator(
        `[data-quiz-question="${question.id}"]`,
      );
      const label = card
        .locator('label')
        .filter({ hasText: rightOptionText! })
        .first();
      await label.scrollIntoViewIfNeeded();
      await label.click();
    }
    await quizSection
      .getByRole('button', {
        name: isAr ? 'التحقق من الإجابات' : 'Check answers',
      })
      .click();
    await expect(page.getByTestId('lesson-finished-badge')).toBeVisible();

    // Test out of the module before finishing all its lessons.
    await page.goto(`/${locale}/academy/course/${MODULE_SLUG}`);
    await expect(page.getByTestId('module-test-section')).toBeVisible();
    await page.getByTestId('module-test-start').click();
    await expect(page.getByTestId('module-test-submit')).toBeVisible();

    const answerByQuestion = new Map<string, string>();
    for (const slug of moduleLessonSlugs()) {
      const moduleLesson = readLesson(slug, locale);
      for (const question of moduleLesson.quiz) {
        answerByQuestion.set(
          question.question,
          question.options[question.answer] ?? '',
        );
      }
    }

    const questionCards = page.locator('[data-module-test-question]');
    const questionCount = await questionCards.count();
    expect(questionCount).toBeGreaterThanOrEqual(8);
    expect(questionCount).toBeLessThanOrEqual(10);
    for (let index = 0; index < questionCount; index += 1) {
      const card = questionCards.nth(index);
      const legendText = (await card.locator('legend').textContent()) ?? '';
      const entry = Array.from(answerByQuestion.entries()).find(([question]) =>
        legendText.includes(question),
      );
      expect(entry, `Could not match a module question: ${legendText}`).toBeTruthy();
      const rightText = entry![1];
      await card
        .locator('label')
        .filter({ hasText: rightText })
        .first()
        .click();
    }
    await page.getByTestId('module-test-submit').click();
    await expect(page.getByTestId('module-test-result')).toHaveAttribute(
      'data-passed',
      'true',
    );
    await expect(page.getByTestId('module-test-passed-badge')).toContainText(
      isAr ? 'اجتيزت بالاختبار' : 'Tested out',
    );
    await expect(page.getByTestId('module-status-badge')).toHaveAttribute(
      'data-module-status',
      'tested_out',
    );
    await expectAccessibleAndNoOverflow(page);

    // Lessons stay open after testing out.
    const firstModuleLesson = moduleLessonSlugs()[0]!;
    await expect(
      page.locator(`[data-lesson-slug="${firstModuleLesson}"] a`),
    ).toHaveCount(1);
  });
}
