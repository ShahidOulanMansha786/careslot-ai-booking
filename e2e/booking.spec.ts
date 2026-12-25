import { expect, test, type Page } from '@playwright/test';

const DEMO = { email: 'demo@careslot.test', password: 'Demo@1234' };

// Times come back with a narrow space before AM/PM, so match any space
const loose = (text: string) => new RegExp(text.trim().replace(/\s+/g, '\\s'));

async function logIn(page: Page) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(DEMO.email);
  await page.getByLabel('Password', { exact: true }).fill(DEMO.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test('landing page shows real free times and asks visitors to sign up', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Book your visit in one message.' }),
  ).toBeVisible();

  const slip = page.getByRole('group', { name: 'Free times' }).getByRole('button').first();
  await expect(slip).toBeVisible();
  await slip.click();
  await expect(page).toHaveURL(/\/signup\?next=.*appointments%2Fnew/);
});

test('patient books with the form, sees it, then cancels it', async ({ page }) => {
  await logIn(page);
  await page.goto('/appointments/new');
  await page.getByRole('radio', { name: /General Checkup/ }).click();

  // The first open day can already be full, so move on until a free time shows up
  const firstTime = page.locator('fieldset button').first();
  const nextDay = page.getByRole('button', { name: 'Try the next day' });
  for (let i = 0; i < 6 && !(await firstTime.isVisible()); i++) {
    await expect(firstTime.or(nextDay)).toBeVisible();
    if (await nextDay.isVisible()) await nextDay.click();
  }
  const time = (await firstTime.innerText()).trim();
  await firstTime.click();

  // Summary reads like "Friday 25 December at 9:00 AM"
  const summary = await page.getByText(/ at \d{1,2}:\d{2}\s[AP]M$/).innerText();
  const [, weekday, day, month] = summary.match(/^(\w+) (\d+) (\w+) at/)!;
  const cardDay = `${weekday.slice(0, 3)} ${day} ${month.slice(0, 3)}`;

  await page.getByRole('button', { name: 'Confirm booking' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText(/^Booked: General Checkup/)).toBeVisible();

  await page.goto('/appointments');
  const card = page
    .locator('article')
    .filter({ hasText: 'General Checkup' })
    .filter({ hasText: cardDay })
    .filter({ hasText: loose(`· ${time} –`) }); // start time, not an end time
  await expect(card).toHaveCount(1);

  await card.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Yes, cancel' }).click();
  await expect(page.getByText('Appointment cancelled. The time is free again.')).toBeVisible();
  await expect(card).toHaveCount(0);
});

test('logged-out visitors are sent to log in', async ({ page }) => {
  await page.goto('/appointments');
  await expect(page).toHaveURL(/\/login/);
});
