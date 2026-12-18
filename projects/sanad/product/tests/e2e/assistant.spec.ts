import fs from 'node:fs/promises';
import path from 'node:path';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';

type ReadyGuide = {
  projectId: string;
  guideId: string;
  steps: Array<{ key: string; title: string }>;
};

function pendingStorageKey(projectId: string): string {
  return `sanad.workspace.pending.v1:${projectId}`;
}

async function waitForPendingToClear(page: Page, projectId: string) {
  await expect
    .poll(
      async () =>
        await page.evaluate(
          (key) => window.localStorage.getItem(key),
          pendingStorageKey(projectId),
        ),
      { timeout: 15_000 },
    )
    .toBeNull();
}

async function withFixture<T>(
  name: string,
  value: unknown,
  fn: () => Promise<T>,
): Promise<T> {
  const filePath = path.join(
    process.cwd(),
    'tests',
    'fixtures',
    'ai',
    name,
  );
  const original = await fs.readFile(filePath, 'utf8');
  try {
    await fs.writeFile(filePath, JSON.stringify(value, null, 2), 'utf8');
    return await fn();
  } finally {
    await fs.writeFile(filePath, original, 'utf8');
  }
}

function answerFixture(locale: 'en' | 'ar') {
  const ar = locale === 'ar';
  return {
    answer: ar
      ? 'تحقق من أن الخرطوشة الجديدة مسطحة في جسم الحنفية وأن الدبابيس تتطابق مع الفتحات.'
      : 'Check that the new cartridge sits flat in the tap body and that its small pins line up with the matching slots.',
    nextAction: ar
      ? 'تأكد من محاذاة الدبابيس الصغيرة مع الفتحات.'
      : 'Check that the two small pins on the cartridge line up with the slots.',
    decision: 'continue',
    decisionReason: ar
      ? 'هذا يطابق خطوة الدليل ولا توجد علامات خطر.'
      : 'This matches the guide step and there are no danger signs.',
    askFor: [],
    problem: null,
    factIds: [],
    returnToStep: null,
    safety: { level: 'low', message: '', stopNow: false },
  };
}

function checkFirstFixture(locale: 'en' | 'ar') {
  const ar = locale === 'ar';
  return {
    canJudge: true,
    whyNot: '',
    correct: [ar ? 'الخرطوشة الجديدة موضوعة في جسم الحنفية.' : 'The new cartridge is in the tap body.'],
    incorrect: [
      {
        what: ar
          ? 'الخرطوشة مثبتة بالاتجاه الخاطئ'
          : 'The cartridge is turned the wrong way',
        why: ar
          ? 'الدبابيس الصغيرة لا تتطابق مع الفتحات في جسم الحنفية.'
          : 'The small pins do not line up with the matching slots in the tap body.',
        fix: ar
          ? 'ارفع الخرطوشة وأدرها حتى يتطابق الدبابيس مع الفتحات ثم ثبّتها بشكل مسطح.'
          : 'Lift the cartridge out, turn it until both pins line up with the slots and seat it flat.',
      },
    ],
    missing: [],
    inspectCloser: [],
    decision: 'check_first',
    decisionReason: ar
      ? 'الخرطوشة ليست في الاتجاه الصحيح.'
      : 'The cartridge is not seated in the right orientation.',
    marks: [
      {
        label: ar ? 'تحقق من موضع دبابيس الخرطوشة' : 'Check where the cartridge pins sit',
        box: [250, 250, 650, 650],
        kind: 'look_here',
      },
    ],
  };
}

function checkFixedFixture(locale: 'en' | 'ar') {
  const ar = locale === 'ar';
  return {
    canJudge: true,
    whyNot: '',
    correct: [
      ar
        ? 'الخرطوشة مسطحة والدبابيس في مكانها الصحيح.'
        : 'The cartridge is flat and the pins line up with the slots.',
    ],
    incorrect: [],
    missing: [],
    inspectCloser: [],
    decision: 'continue',
    decisionReason: ar
      ? 'كل شيء يطابق الخطوة والآن يمكنك المتابعة.'
      : 'Everything matches the step, so you can go on.',
    marks: [],
  };
}

async function createReadyGuide(
  page: Page,
  options: {
    locale: 'en' | 'ar';
    goal: string;
  },
): Promise<ReadyGuide> {
  const { locale } = options;
  await signUp(page, { locale });
  const origin = new URL(page.url()).origin;
  const createResponse = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal: options.goal,
      kind: 'build',
      categorySlug: 'plumbing',
    },
    headers: { origin },
  });
  expect(createResponse.status()).toBe(201);
  const created = (await createResponse.json()) as {
    project: { id: string };
  };
  const projectId = created.project.id;

  await page.goto(`/${locale}/projects/${projectId}`);
  const createButton = page.getByTestId('guide-create-button');
  await expect(createButton).toBeVisible({ timeout: 30_000 });
  await expect(createButton).toBeEnabled({ timeout: 30_000 });
  await createButton.click();
  const openButton = page.getByTestId('guide-open-button');
  await expect(openButton).toBeVisible({ timeout: 60_000 });
  await openButton.click();
  await expect(page).toHaveURL(
    new RegExp(`/${locale}/projects/${projectId}/guide$`),
  );

  const stateResponse = await page.request.get(
    `${origin}/api/projects/${projectId}/guides`,
  );
  expect(stateResponse.ok()).toBe(true);
  const state = (await stateResponse.json()) as {
    activeGuide: {
      id: string;
      content: { steps: Array<{ key: string; title: string }> };
    } | null;
  };
  expect(state.activeGuide).not.toBeNull();
  return {
    projectId,
    guideId: state.activeGuide?.id ?? '',
    steps: (state.activeGuide?.content.steps ?? []).map((step) => ({
      key: step.key,
      title: step.title,
    })),
  };
}

async function openAssistantPanel(page: Page) {
  const openButton = page.getByTestId('assistant-open-button');
  if (await openButton.isVisible()) {
    await openButton.click();
  }
  const panel = page.getByTestId('assistant-panel');
  await expect(panel).toBeVisible({ timeout: 15_000 });
  return panel;
}

async function sendPhotoCheck(
  page: Page,
  panel: Locator,
  fixture: unknown,
  options: {
    fileName: string;
    expectedDecision: 'check_first' | 'continue';
    expectedLabel: string;
  },
) {
  const before = await panel.getByTestId('assistant-message-assistant').count();
  const sendButton = panel.getByTestId('expert-send-button');
  const quickButton = panel.getByTestId('assistant-quick-isThisRight');
  await expect(quickButton).toBeEnabled({ timeout: 30_000 });
  await withFixture('assistant.check.json', fixture, async () => {
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      quickButton.click(),
    ]);
    const photo = await createSmallJpeg(140, 105);
    await chooser.setFiles({
      name: options.fileName,
      mimeType: 'image/jpeg',
      buffer: photo,
    });
    await expect(panel.getByTestId('upload-card-image')).toBeVisible({
      timeout: 15_000,
    });
    await expect(sendButton).toBeEnabled({ timeout: 15_000 });
    await sendButton.click();
    await expect(panel.getByTestId('assistant-message-assistant')).toHaveCount(
      before + 1,
      { timeout: 60_000 },
    );
    const band = panel.getByTestId('assistant-decision-band').last();
    await expect(band).toHaveAttribute(
      'data-decision',
      options.expectedDecision,
      { timeout: 60_000 },
    );
    await expect(band).toContainText(options.expectedLabel);
  });
  await expect(quickButton).toBeEnabled({ timeout: 30_000 });
}

async function runAssistantFlow(page: Page, locale: 'en' | 'ar') {
  test.setTimeout(180_000);
  const goal =
    locale === 'ar'
      ? 'استبدال خرطوشة حنفية المطبخ التي تسرّب الماء تحت الحوض.'
      : 'Replace the leaking kitchen tap cartridge under the sink.';
  const ready = await createReadyGuide(page, { locale, goal });
  const firstStep = ready.steps[0]!;
  const nextStep = ready.steps[1] ?? null;

  await page.goto(
    `/${locale}/projects/${ready.projectId}/guide/step/${encodeURIComponent(firstStep.key)}`,
  );
  await expect(page.getByTestId('step-page')).toBeVisible();
  const panel = await openAssistantPanel(page);
  const input = panel.getByTestId('expert-message-input');
  const sendButton = panel.getByTestId('expert-send-button');

  await withFixture('assistant.answer.json', answerFixture(locale), async () => {
    await input.fill(
      locale === 'ar' ? 'ماذا أتحقق الآن؟' : 'What should I check now?',
    );
    await sendButton.click();
    await expect(
      panel.getByTestId('assistant-message-assistant'),
    ).toHaveCount(1, { timeout: 60_000 });
    const band = panel.getByTestId('assistant-decision-band').last();
    await expect(band).toHaveAttribute('data-decision', 'continue', {
      timeout: 60_000,
    });
    await expect(band).toContainText(locale === 'ar' ? 'تابع' : 'Go on');
  });
  await expect(
    panel.getByTestId('assistant-quick-isThisRight'),
  ).toBeEnabled({ timeout: 30_000 });

  await sendPhotoCheck(page, panel, checkFirstFixture(locale), {
    fileName: 'progress-1.jpg',
    expectedDecision: 'check_first',
    expectedLabel: locale === 'ar' ? 'تحقق أولاً' : 'Check first',
  });

  await sendPhotoCheck(page, panel, checkFixedFixture(locale), {
    fileName: 'progress-2.jpg',
    expectedDecision: 'continue',
    expectedLabel: locale === 'ar' ? 'تابع' : 'Go on',
  });

  const closeButton = panel
    .getByRole('button', { name: locale === 'ar' ? 'إغلاق' : 'Close' })
    .first();
  if (await closeButton.isVisible()) {
    await closeButton.click();
  }

  const doneCheckbox = page.getByTestId('done-when-checkbox');
  await expect(doneCheckbox).toBeVisible();
  await doneCheckbox.locator('xpath=..').click();
  await expect.poll(async () => await doneCheckbox.isChecked()).toBe(true);
  await waitForPendingToClear(page, ready.projectId);

  const nextButton = page.getByTestId('step-next-button');
  await expect(nextButton).toBeEnabled({ timeout: 15_000 });
  await nextButton.click();
  if (nextStep) {
    await expect(page).toHaveURL(
      new RegExp(
        `/${locale}/projects/${ready.projectId}/guide/step/${encodeURIComponent(nextStep.key)}$`,
      ),
      { timeout: 15_000 },
    );
  } else {
    await expect(page).toHaveURL(
      new RegExp(`/${locale}/projects/${ready.projectId}/guide$`),
      { timeout: 15_000 },
    );
  }
  await waitForPendingToClear(page, ready.projectId);
}

test('English: ask, send progress photos, get check first, fix, go on and finish the step', async ({
  page,
}) => {
  await runAssistantFlow(page, 'en');
});

test('Arabic: ask, send progress photos, get check first, fix, go on and finish the step', async ({
  page,
}) => {
  await runAssistantFlow(page, 'ar');
});
