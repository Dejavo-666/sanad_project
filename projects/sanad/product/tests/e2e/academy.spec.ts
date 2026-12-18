import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

type StarterQuizLesson = {
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    answer: number;
    explanation: string;
  }>;
};

async function expectAccessibleAndNoOverflow(page: Page) {
  const axeResults = await new AxeBuilder({ page }).analyze();
  const blocking = axeResults.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(blocking).toEqual([]);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}

function unwrittenAutomotiveLessonSlugs(): string[] {
  const academy = path.join(process.cwd(), 'content', 'academy');
  const syllabus = JSON.parse(
    fs.readFileSync(path.join(academy, 'syllabus', 'automotive.json'), 'utf8'),
  ) as {
    categories: Array<{
      levels: Array<{ modules: Array<{ lessons: Array<{ slug: string }> }> }>;
    }>;
  };
  const slugs = syllabus.categories.flatMap((category) =>
    category.levels.flatMap((level) =>
      level.modules.flatMap((module) => module.lessons.map((lesson) => lesson.slug)),
    ),
  );
  return slugs.filter(
    (slug) =>
      !fs.existsSync(path.join(academy, 'lessons', 'automotive', `${slug}.ar.json`)) &&
      !fs.existsSync(path.join(academy, 'lessons', 'automotive', `${slug}.en.json`)),
  );
}

test('Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick', async ({
  page,
}) => {
  await signUp(page, { locale: 'ar' });

  // Open Academy landing page in Arabic
  await page.goto('/ar/academy');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expectAccessibleAndNoOverflow(page);

  // Open the Automotive field map
  const autoFieldCard = page.locator('[data-field-slug="automotive"]');
  await expect(autoFieldCard).toBeVisible();
  await autoFieldCard.getByRole('link').first().click();

  await expect(page).toHaveURL(/\/ar\/academy\/automotive$/);
  await expectAccessibleAndNoOverflow(page);

  // Verify unwritten lessons show "لم يُكتب بعد" with no link. Lesson tasks keep writing lessons, so the row is a
  // syllabus lesson that has no lesson file yet (none left: nothing to check here).
  const unwrittenSlug = unwrittenAutomotiveLessonSlugs()[0];
  if (unwrittenSlug) {
    const unwrittenRow = page.locator(`[data-lesson-slug="${unwrittenSlug}"]`);
    await expect(unwrittenRow).toContainText('لم يُكتب بعد');
    await expect(unwrittenRow.locator('a')).toHaveCount(0);
  }

  // Jump straight to the second written level 1 lesson from its module card (nothing locked)
  const targetLessonLink = page
    .locator('[data-lesson-slug="auto-main-car-parts"]')
    .locator('a');
  await expect(targetLessonLink).toBeVisible();
  await targetLessonLink.click();

  await expect(page).toHaveURL(/\/ar\/academy\/lesson\/auto-main-car-parts$/);
  await expectAccessibleAndNoOverflow(page);

  // Verify the "Good to know first" advisory list is shown and links to the prerequisite
  const goodToKnow = page.getByTestId('good-to-know');
  await expect(goodToKnow).toBeVisible();
  await expect(goodToKnow).toContainText('مفيد معرفته أولاً');
  await expect(
    goodToKnow.locator('a[href*="/academy/lesson/auto-workshop-safety"]'),
  ).toHaveCount(1);

  // Read the Arabic lesson file to check no answers/explanations leaked before submission
  const lessonFilePath = path.join(
    process.cwd(),
    'content',
    'academy',
    'lessons',
    'automotive',
    'auto-main-car-parts.ar.json',
  );
  const lessonData = JSON.parse(
    fs.readFileSync(lessonFilePath, 'utf8'),
  ) as StarterQuizLesson;

  const htmlBeforeSubmit = await page.content();
  expect(htmlBeforeSubmit).not.toMatch(/\\?"answer\\?":\s*\d+/);
  expect(htmlBeforeSubmit).not.toMatch(/\\?"explanation\\?":/);
  for (const question of lessonData.quiz) {
    expect(htmlBeforeSubmit).not.toContain(question.explanation);
  }

  // Also verify the quiz API GET response strips answer and explanation before submission
  const quizSection = page.getByTestId('lesson-quiz');
  const lessonId = await quizSection.getAttribute('data-lesson-id');
  expect(lessonId).toBeTruthy();

  const quizApiRes = await page.request.get(
    `/api/lessons/${lessonId}/quiz?locale=ar`,
  );
  expect(quizApiRes.status()).toBe(200);
  const quizApiText = await quizApiRes.text();
  expect(quizApiText).not.toContain('"answer"');
  expect(quizApiText).not.toContain('"explanation"');
  for (const question of lessonData.quiz) {
    expect(quizApiText).not.toContain(question.explanation);
  }

  // Select the right Arabic option for every question regardless of shuffled order
  for (const question of lessonData.quiz) {
    const rightOptionText = question.options[question.answer];
    expect(rightOptionText).toBeTruthy();

    const questionCard = quizSection.locator(
      `[data-quiz-question="${question.id}"]`,
    );
    const matchingLabel = questionCard
      .locator('label')
      .filter({ hasText: rightOptionText! });
    await matchingLabel.scrollIntoViewIfNeeded();
    await matchingLabel.click();
  }

  // Submit the quiz and verify finished status and score feedback
  await quizSection.getByRole('button', { name: 'التحقق من الإجابات' }).click();

  await expect(page.getByTestId('lesson-finished-badge')).toBeVisible();
  await expect(page.getByTestId('lesson-finished-status')).toBeVisible();
  await expect(quizSection).toContainText('أنهيت الدرس');
  await expect(quizSection).toContainText(/100%|١٠٠%/);

  // Reload the page and confirm finished progress persists
  await page.reload();
  await expect(page.getByTestId('lesson-finished-badge')).toBeVisible();
  await expect(page.getByTestId('lesson-finished-status')).toBeVisible();

  // Navigate back to the field map and confirm the finished tick shows on the map
  await page.goto('/ar/academy/automotive');
  const finishedMapRow = page.locator(
    '[data-lesson-slug="auto-main-car-parts"]',
  );
  await expect(finishedMapRow).toHaveAttribute('data-lesson-finished', 'true');
  await expect(finishedMapRow).toContainText('مُنجز');
});

type StarterFormatLesson = {
  recap: string;
  blocks: Array<
    | { type: 'order'; heading: string; items: string[] }
    | {
        type: 'diagram';
        heading: string;
        spec: {
          type: string;
          nodes?: Array<{ id: string; label: string }>;
          notes?: Record<string, string>;
        };
      }
    | { type: string }
  >;
};

for (const locale of ['en', 'ar'] as const) {
  test(`starter lesson format renders recap, order, and diagram list in ${locale}`, async ({ page }) => {
    await signUp(page, { locale });
    const lessonData = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'content', 'academy', 'lessons', 'automotive', `auto-main-car-parts.${locale}.json`),
        'utf8',
      ),
    ) as StarterFormatLesson;
    const order = lessonData.blocks.find(
      (block): block is Extract<StarterFormatLesson['blocks'][number], { type: 'order' }> => block.type === 'order',
    );
    const diagram = lessonData.blocks.find(
      (block): block is Extract<StarterFormatLesson['blocks'][number], { type: 'diagram' }> => block.type === 'diagram',
    );
    expect(order?.type).toBe('order');
    expect(diagram?.type).toBe('diagram');

    await page.goto(`/${locale}/academy/lesson/auto-main-car-parts`);
    await expect(page.getByTestId('lesson-recap')).toContainText(lessonData.recap);
    const orderList = page.getByTestId('lesson-order').locator('ol li');
    await expect(orderList).toHaveCount(order!.items.length);
    const orderText = (await orderList.allTextContents()).join('\n');
    for (const item of order!.items) {
      expect(orderText).toContain(item);
    }
    await page
      .getByTestId('lesson-order')
      .getByRole('button', {
        name: locale === 'ar' ? 'التحقق من الترتيب' : 'Check order',
      })
      .click();
    const correctSequence = page.getByTestId('order-correct-sequence');
    for (const item of order!.items) {
      await expect(correctSequence).toContainText(item);
    }

    const nodes = diagram!.spec.nodes ?? [];
    const diagramList = page.getByTestId('lesson-diagram').locator('ol li');
    await expect(diagramList).toHaveCount(nodes.length);
    await expect(diagramList.first()).toContainText(nodes[0]!.label);
    await expect(diagramList.first()).toContainText(diagram!.spec.notes?.[nodes[0]!.id] ?? '');
  });
}
