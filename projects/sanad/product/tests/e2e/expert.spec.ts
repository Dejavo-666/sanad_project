import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';

type ExpertFlowTexts = {
  locale: 'en' | 'ar';
  heading: string;
  question: string;
  sendButton: string;
  trustLabel: string;
  nextStepLabel: string;
  makeProjectButton: string;
  readAloudButton: string;
};

const EN_TEXTS: ExpertFlowTexts = {
  locale: 'en',
  heading: 'Ask the practical expert',
  question: 'My kitchen sink trap drips whenever I run the tap. What should I check first?',
  sendButton: 'Send',
  trustLabel: 'General AI explanation',
  nextStepLabel: 'Next step',
  makeProjectButton: 'Make this a project',
  readAloudButton: 'Read aloud',
};

const AR_TEXTS: ExpertFlowTexts = {
  locale: 'ar',
  heading: 'اسأل الخبير العملي',
  question: 'سيفون حوض المطبخ يسرّب الماء عند فتح الحنفية. ماذا أفحص أولاً؟',
  sendButton: 'إرسال',
  trustLabel: 'شرح عام بالذكاء الاصطناعي',
  nextStepLabel: 'الخطوة التالية',
  makeProjectButton: 'حوّله إلى مشروع',
  readAloudButton: 'اقرأ بصوت عالٍ',
};

async function expectAccessibleAndNoOverflow(page: Page) {
  await expect(page).toHaveTitle(/\S/);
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

async function runExpertFlow(page: Page, texts: ExpertFlowTexts) {
  const { locale } = texts;

  await signUp(page, { locale });
  await page.goto(`/${locale}/expert`);

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    texts.heading,
  );
  await expectAccessibleAndNoOverflow(page);

  // Create the conversation first and open its thread page so sending keeps
  // the mounted workspace alive and the waiting state is not raced by a redirect.
  const origin = new URL(page.url()).origin;
  const createRes = await page.request.post('/api/conversations', {
    data: {},
    headers: { origin },
  });
  expect(createRes.status()).toBe(201);
  const created = (await createRes.json()) as {
    conversation: { id: string };
  };
  const conversationId = created.conversation.id;
  expect(conversationId).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
  );

  await page.goto(`/${locale}/expert/${conversationId}`);
  const conversationUrlPattern = new RegExp(
    `/${locale}/expert/${conversationId}$`,
  );
  await expect(page).toHaveURL(conversationUrlPattern);

  // Attach a photo and type a question.
  const photo = await createSmallJpeg(240, 180, { r: 11, g: 85, b: 99 });
  await page.getByTestId('upload-file-input').setInputFiles([
    { name: 'sink-trap.jpg', mimeType: 'image/jpeg', buffer: photo },
  ]);
  await expect(page.getByTestId('upload-card-image')).toHaveCount(1, {
    timeout: 15_000,
  });

  await page.getByTestId('expert-message-input').fill(texts.question);

  // Hold the job poll in "thinking" state so we reliably test reloading
  // during the wait and still receiving the completed answer after reload.
  await page.route('**/api/jobs/*', async (route) => {
    const url = new URL(route.request().url());
    const id = url.pathname.split('/').pop() ?? 'job';
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id,
        type: 'expert.answer',
        status: 'running',
        progress: 45,
        stageKey: 'thinking',
        result: null,
        errorCode: null,
      }),
    });
  });

  await expect(page.getByTestId('expert-send-button')).toContainText(
    texts.sendButton,
  );
  await page.getByTestId('expert-send-button').click();

  await expect(page).toHaveURL(conversationUrlPattern, { timeout: 15_000 });
  await expect(page.getByTestId('expert-waiting')).toBeVisible({
    timeout: 15_000,
  });

  // Remove the hold and reload mid-wait; the answer still arrives from the server.
  await page.unroute('**/api/jobs/*');
  await page.reload();

  const answerCard = page.getByTestId('expert-answer-card').first();
  await expect(answerCard).toBeVisible({ timeout: 30_000 });
  await expect(answerCard).toContainText(texts.trustLabel);
  await expect(answerCard.getByTestId('answer-next-step')).toContainText(
    texts.nextStepLabel,
  );
  await expect(answerCard.getByTestId('speak-play-button')).toContainText(
    texts.readAloudButton,
  );
  await expectAccessibleAndNoOverflow(page);

  // Turn the conversation into a project and verify it opens with the photo attached.
  const makeProjectButton = answerCard.getByTestId('make-project-button');
  await expect(makeProjectButton).toContainText(texts.makeProjectButton);
  await makeProjectButton.click();
  const projectUrlPattern = new RegExp(
    `/${locale}/projects/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`,
  );
  await expect(page).toHaveURL(projectUrlPattern, { timeout: 20_000 });
  await expect(page.locator('#project-photos img')).toHaveCount(1, {
    timeout: 15_000,
  });
  await expectAccessibleAndNoOverflow(page);
}

for (const texts of [EN_TEXTS, AR_TEXTS]) {
  test(
    `${texts.locale === 'en' ? 'English' : 'Arabic'} AI expert flow: photo, reload during wait, answer, make project`,
    async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name === 'tablet',
        'The expert flow runs at phone and desktop size only.',
      );
      await runExpertFlow(page, texts);
    },
  );
}
