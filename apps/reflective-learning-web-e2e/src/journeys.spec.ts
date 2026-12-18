import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test';

/** Seeded by `nx run api-reflective-learning:seed`; all share this password. */
const PASSWORD = 'password123';
const TOPIC = 'Black Hole';
/** Local Supabase CLI stack and its fixed demo publishable key (see the app's environment.ts). */
const SUPABASE_URL = 'http://127.0.0.1:55321';
const PUBLISHABLE_KEY = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH';

async function signInAs(page: Page, email: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel(/email/i).first().fill(email);
  await page.getByLabel(/password/i).first().fill(PASSWORD);
  await page.getByRole('button', { name: /sign in/i }).last().click();
  await expect(page).toHaveURL(/\/library$/);
}

async function signIn(page: Page, account: 'student' | 'teacher'): Promise<void> {
  await signInAs(page, `${account}@reflective.local`);
}

/**
 * Signs up a brand-new student, so quizzes start with every question unseen and
 * progress starts empty however often the suite reruns against the same stack.
 */
async function signInAsNewStudent(page: Page, request: APIRequestContext): Promise<void> {
  const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@reflective.local`;
  const response = await request.post(`${SUPABASE_URL}/auth/v1/signup`, {
    headers: { apikey: PUBLISHABLE_KEY },
    data: { email, password: PASSWORD, data: { requested_role: 'student' } },
  });
  expect(response.ok()).toBe(true);
  await signInAs(page, email);
}

/** Opens the topic reader from the library. */
async function openTopic(page: Page): Promise<void> {
  await page.getByRole('button', { name: `Read ${TOPIC}` }).click();
  await expect(page).toHaveURL(/\/topics\/legacy-black-hole\/read\?/);
}

/** Picks the first option of every question, leaving the runner on the last one. */
async function answerEveryQuestion(quiz: Locator, total: number): Promise<void> {
  for (let i = 0; i < total; i++) {
    await quiz.getByRole('radio').first().click();
    if (i < total - 1) {
      await quiz.getByRole('button', { name: 'Next' }).click();
    }
  }
}

/** Flips the keyword on `card` away from its seeded decision first, then back. */
async function decisionOrder(card: Locator): Promise<readonly ['Approve' | 'Reject', 'Approve' | 'Reject']> {
  return (await card.innerText()).includes('Approved') ? ['Reject', 'Approve'] : ['Approve', 'Reject'];
}

const decided = { Approve: 'Approved', Reject: 'Rejected' } as const;

test('guests are sent to sign in', async ({ page }) => {
  await page.goto('/topics/legacy-black-hole/read');
  await expect(page).toHaveURL(/\/login\?returnUrl=/);
});

test('a student opens the practice card and takes every question read so far', async ({ page, request }) => {
  await signInAsNewStudent(page, request);
  await expect(page.getByRole('button', { name: 'Add topic' })).toHaveCount(0);
  await openTopic(page);

  // The launcher starts as a button and expands into the card on demand.
  const launcher = page.getByRole('complementary', { name: 'Chapter quiz' });
  await expect(launcher).toHaveCount(0);
  await page.getByRole('button', { name: 'Open the quiz launcher' }).click();
  await expect(launcher).toBeVisible();
  const label = await launcher.getByText(/Multiple-choice questions: \d+ of \d+/).innerText();
  const [, chosen, available] = label.match(/(?<!\d)(\d+) of (\d+)/) ?? [];
  // Defaults to every question generated up to this paragraph (no cap of 10).
  expect(chosen).toBe(available);
  await launcher.getByRole('button', { name: /start mcq quiz/i }).click();

  const quiz = page.getByRole('region', { name: 'Multiple-choice quiz' });
  await expect(quiz.getByRole('radiogroup')).toBeVisible();
  const counter = await quiz.getByText(/Question 1 of \d+/).innerText();
  const total = Number(counter.match(/of (\d+)/)?.[1]);
  expect(total).toBe(Number(available));
  await answerEveryQuestion(quiz, total);
  await quiz.getByRole('button', { name: 'Submit answers' }).click();
  await expect(quiz.getByText(/correct \(\d+%\)/)).toBeVisible();

  await quiz.getByRole('button', { name: 'Done' }).click();
  const results = page.getByRole('region', { name: 'Quiz results' });
  await expect(results.getByText(new RegExp(`of ${total} correct`))).toBeVisible();
  await results.getByRole('button', { name: 'Keep reading' }).click();
  await expect(page).toHaveURL(/\/read\?/);

  // The score is saved, and the questions just answered are not offered again.
  await expect(page.getByTestId('study-reader-progress')).toContainText(/Score \d+%/);
  await page.getByRole('button', { name: 'Open the quiz launcher' }).click();
  await expect(page.getByText(/No new multiple-choice questions yet|Multiple-choice questions: \d+ of \d+/)).toBeVisible();
  const remaining = page.getByText(/Multiple-choice questions: \d+ of (\d+)/);
  if (await remaining.count()) {
    const left = Number((await remaining.innerText()).match(/of (\d+)/)?.[1]);
    expect(left).toBeLessThan(total);
  }
});

test('finishing a chapter saves it and offers a quiz on what was read', async ({ page, request }) => {
  await signInAsNewStudent(page, request);
  await openTopic(page);
  await expect(page.getByTestId('study-reader-progress')).toHaveText(/0 of \d+ chapters/);

  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const prompt = page.getByRole('dialog');
  await expect(prompt.getByText('Chapter 1 done')).toBeVisible();
  await expect(prompt.getByRole('button', { name: /start mcq quiz/i })).toBeVisible();
  await prompt.getByRole('button', { name: 'Keep reading' }).click();
  await expect(prompt).toHaveCount(0);
  await expect(page.locator('[aria-current="page"]')).toContainText('2');
  await expect(page.getByTestId('study-reader-progress')).toHaveText(/1 of \d+ chapters/);

  // Progress survives a reload and shows on the library card.
  await page.reload();
  await expect(page.getByTestId('study-reader-progress')).toHaveText(/1 of \d+ chapters/);
  await page.getByRole('button', { name: 'Back to library' }).click();
  await expect(page.getByText(/1 of \d+ chapters/).first()).toBeVisible();
});

test('the chapter pane collapses', async ({ page }) => {
  await signIn(page, 'student');
  await openTopic(page);
  const outline = page.getByRole('navigation', { name: 'Chapters' });
  await expect(outline.getByRole('listitem').first()).toBeVisible();
  await page.getByRole('button', { name: 'Hide chapters' }).click();
  await expect(outline.getByRole('listitem')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show chapters' }).click();
  await expect(outline.getByRole('listitem').first()).toBeVisible();
});

test('a missed answer links back to its paragraph', async ({ page, request }) => {
  await signInAsNewStudent(page, request);
  await openTopic(page);
  await page.getByRole('button', { name: 'Open the quiz launcher' }).click();
  await page.getByRole('button', { name: /start mcq quiz/i }).click();

  const quiz = page.getByRole('region', { name: 'Multiple-choice quiz' });
  await expect(quiz.getByRole('radiogroup')).toBeVisible();
  const total = Number((await quiz.getByText(/Question 1 of \d+/).innerText()).match(/of (\d+)/)?.[1]);
  // Always picking the first option misses at least one question in practice.
  await answerEveryQuestion(quiz, total);
  await quiz.getByRole('button', { name: 'Submit answers' }).click();
  await quiz.getByRole('button', { name: 'Done' }).click();

  const results = page.getByRole('region', { name: 'Quiz results' });
  const reread = results.getByRole('button', { name: /Reread paragraph \d+/ }).first();
  const paragraph = Number((await reread.innerText()).match(/(\d+)/)?.[1]) - 1;
  await reread.click();
  await expect(page).toHaveURL(new RegExp(`focus=${paragraph}`));
  await expect(page.locator(`[data-paragraph-index="${paragraph}"]`)).toHaveClass(/paragraph--focused/);
});

test('a student answers a written question and gets a grade', async ({ page }) => {
  await signIn(page, 'student');
  await openTopic(page);
  await page.getByRole('button', { name: 'Open the quiz launcher' }).click();
  await page.getByRole('button', { name: /written questions/i }).click();

  const question = page.getByRole('region', { name: 'Written answer question' });
  await question
    .getByRole('textbox', { name: 'Your answer' })
    .fill('A black hole is a region of spacetime where gravity is so strong that not even light can escape.');
  await question.getByRole('button', { name: 'Check my answer' }).click();
  await expect(question.getByRole('progressbar', { name: /Similarity \d+%/ })).toBeVisible();
  await expect(question.getByRole('button', { name: 'Next question' })).toBeVisible();
});

test('students cannot open curation', async ({ page }) => {
  await signIn(page, 'student');
  await page.goto('/topics/legacy-black-hole/curate');
  await expect(page).toHaveURL(/\/library$/);
});

test('a teacher flips a keyword decision and restores it', async ({ page }) => {
  await signIn(page, 'teacher');
  await expect(page.getByRole('button', { name: 'Add topic' })).toBeVisible();
  await page.getByRole('button', { name: `Curate ${TOPIC}` }).click();

  const review = page.getByRole('region', { name: `Keyword review for ${TOPIC}` });
  const card = review.getByRole('article');
  await expect(card).toBeVisible();
  const keyword = await card.getByRole('paragraph').first().innerText();
  // Restore the seeded decision so reruns start from the same state.
  for (const decision of await decisionOrder(card)) {
    await review.getByRole('button', { name: decision, exact: true }).click();
    await expect(card).toContainText(decided[decision]);
    await expect(card.getByRole('paragraph').first()).toHaveText(keyword);
  }
});

test('a teacher opens the add-topic form', async ({ page }) => {
  await signIn(page, 'teacher');
  await page.getByRole('button', { name: 'Add topic' }).click();
  await expect(page).toHaveURL(/\/topics\/new$/);
  await expect(page.getByRole('heading', { name: 'Add a topic' })).toBeVisible();
});

/** The light canvas colour (`--rl-canvas`, #f5f6fa) as the browser reports it. */
const LIGHT_CANVAS = 'rgb(245, 246, 250)';

test('the theme toggle switches to dark and remembers it after a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/login');
  const root = page.locator('html');
  const body = page.locator('body');
  await expect(body).toHaveCSS('background-color', LIGHT_CANVAS);

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(root).toHaveClass(/rl-theme-dark/);
  // toHaveCSS retries, so the body's fade between themes can settle.
  await expect(body).not.toHaveCSS('background-color', LIGHT_CANVAS);

  await page.reload();
  await expect(root).toHaveClass(/rl-theme-dark/);
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(root).toHaveClass(/rl-theme-light/);
  await expect(body).toHaveCSS('background-color', LIGHT_CANVAS);
});
