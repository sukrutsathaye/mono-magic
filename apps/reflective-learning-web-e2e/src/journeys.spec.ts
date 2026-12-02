import { expect, test, type Locator, type Page } from '@playwright/test';

/** Seeded by `nx run api-reflective-learning:seed`; all share this password. */
const PASSWORD = 'password123';
const TOPIC = 'Black Hole';

async function signIn(page: Page, account: 'student' | 'teacher'): Promise<void> {
  await page.goto('/login');
  await page.getByLabel(/email/i).first().fill(`${account}@reflective.local`);
  await page.getByLabel(/password/i).first().fill(PASSWORD);
  await page.getByRole('button', { name: /sign in/i }).last().click();
  await expect(page).toHaveURL(/\/library$/);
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

test('a student reads a topic and takes the chapter MCQ quiz', async ({ page }) => {
  await signIn(page, 'student');
  await expect(page.getByRole('button', { name: 'Add topic' })).toHaveCount(0);
  await page.getByRole('button', { name: `Read ${TOPIC}` }).click();

  await expect(page).toHaveURL(/\/topics\/legacy-black-hole\/read\?/);
  await page.getByRole('button', { name: /start mcq quiz/i }).click();

  const quiz = page.getByRole('region', { name: 'Multiple-choice quiz' });
  await expect(quiz.getByRole('radiogroup')).toBeVisible();
  const counter = await quiz.getByText(/Question 1 of \d+/).innerText();
  const total = Number(counter.match(/of (\d+)/)?.[1]);
  await answerEveryQuestion(quiz, total);
  await quiz.getByRole('button', { name: 'Submit answers' }).click();
  await expect(quiz.getByText(/correct \(\d+%\)/)).toBeVisible();

  await quiz.getByRole('button', { name: 'Done' }).click();
  const results = page.getByRole('region', { name: 'Quiz results' });
  await expect(results.getByText(new RegExp(`of ${total} correct`))).toBeVisible();
  await results.getByRole('button', { name: 'Keep reading' }).click();
  await expect(page).toHaveURL(/\/read\?/);
});

test('a student answers a written question and gets a grade', async ({ page }) => {
  await signIn(page, 'student');
  await page.getByRole('button', { name: `Read ${TOPIC}` }).click();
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
