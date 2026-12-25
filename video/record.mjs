// Records the demo on the live site. Writes public/rec/desktop.webm, mobile.webm and marks.json.
// marks.json holds a named timestamp (seconds into the recording) and the on-screen box for each step,
// so the Remotion edit can cut, zoom and add sounds in the right places.
import { mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { chromium, devices } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'https://careslot.duckdns.org';
const EMAIL = process.env.DEMO_EMAIL ?? 'ayesha.khan@careslot.test';
const OUT = new URL('./public/rec/', import.meta.url);
const TMP = new URL('./recordings/', import.meta.url);
mkdirSync(OUT, { recursive: true });
rmSync(TMP, { recursive: true, force: true });

// A visible cursor and click ripple, since headless browsers draw none
function cursorScript() {
  const restore = () => JSON.parse(sessionStorage.getItem('__cursor') ?? '[-100,-100]');
  window.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.innerHTML =
      '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2l15 8.5-6.6 1.9L9.6 19z" fill="#1c2420" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, {
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 2147483647,
      pointerEvents: 'none',
    });
    const place = (x, y) => (c.style.transform = `translate(${x - 4}px, ${y - 2}px)`);
    place(...restore());
    document.body.appendChild(c);
    document.addEventListener(
      'mousemove',
      (e) => {
        place(e.clientX, e.clientY);
        sessionStorage.setItem('__cursor', JSON.stringify([e.clientX, e.clientY]));
      },
      true,
    );
    document.addEventListener(
      'mousedown',
      (e) => {
        const r = document.createElement('div');
        Object.assign(r.style, {
          position: 'fixed',
          left: `${e.clientX - 20}px`,
          top: `${e.clientY - 20}px`,
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '2px solid rgba(31,74,61,.55)',
          zIndex: 2147483646,
          pointerEvents: 'none',
          transition: 'transform .5s ease-out, opacity .5s ease-out',
        });
        document.body.appendChild(r);
        requestAnimationFrame(() => {
          r.style.transform = 'scale(1.9)';
          r.style.opacity = '0';
        });
        setTimeout(() => r.remove(), 600);
      },
      true,
    );
  });
}

const browser = await chromium.launch();

async function session(name, options) {
  const dir = new URL(`${name}/`, TMP);
  const context = await browser.newContext({
    ...options,
    reducedMotion: 'no-preference',
    recordVideo: { dir: dir.pathname, size: options.videoSize },
  });
  await context.addInitScript(cursorScript);
  const page = await context.newPage();
  const start = Date.now();
  const marks = [];
  const mark = async (label, locator) => {
    const box = locator ? await locator.boundingBox() : undefined;
    marks.push({ name: label, t: (Date.now() - start) / 1000, box: box ?? undefined });
  };
  const finish = async () => {
    await context.close();
    const file = readdirSync(dir).find((f) => f.endsWith('.webm'));
    renameSync(new URL(file, dir), new URL(`${name}.webm`, OUT));
    return marks;
  };
  return { page, mark, finish };
}

// Moves the cursor in a smooth line, then acts
async function moveTo(page, locator) {
  const b = await locator.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 28 });
  await page.waitForTimeout(250);
}

async function click(page, mark, label, locator) {
  await locator.scrollIntoViewIfNeeded();
  await moveTo(page, locator);
  await mark(`click:${label}`, locator);
  await page.mouse.down();
  await page.mouse.up();
}

async function type(page, mark, label, locator, text) {
  await click(page, mark, `${label}-field`, locator);
  await mark(`type:${label}:start`, locator);
  await page.keyboard.type(text, { delay: 75 });
  await mark(`type:${label}:end`, locator);
  await page.waitForTimeout(300);
}

async function smoothScroll(page, y, ms) {
  await page.evaluate(
    ([target, duration]) =>
      new Promise((done) => {
        const from = window.scrollY;
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / duration);
          const ease = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
          window.scrollTo(0, from + (target - from) * ease);
          if (p < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    [y, ms],
  );
}

// ---- Desktop: landing, chat booking, form booking ----
// ONLY=mobile re-records just the phone part and keeps the desktop take
if (process.env.ONLY !== 'mobile') {
  const { page, mark, finish } = await session('desktop', {
    viewport: { width: 1920, height: 1080 },
    videoSize: { width: 1920, height: 1080 },
  });

  await page.goto(BASE);
  await page.getByRole('group', { name: 'Free times' }).getByRole('button').first().waitFor();
  await page.mouse.move(1500, 700);
  await page.waitForTimeout(2200);
  await mark('landing');
  await page.waitForTimeout(2000);

  const how = await page
    .locator('#how')
    .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  await mark('scroll-how');
  await smoothScroll(page, how, 1400);
  await page.waitForTimeout(3200);
  await smoothScroll(page, 0, 1200);
  await mark('scroll-top');
  await page.waitForTimeout(600);

  const request = page.locator('form:has(#request)');
  await type(
    page,
    mark,
    'request',
    page.locator('#request'),
    'Dental cleaning next Tuesday afternoon',
  );
  await mark('request-box', request);
  await click(page, mark, 'find-time', page.getByRole('button', { name: /Find a time/ }));

  await page.waitForURL(/\/signup/);
  await page.getByLabel('Full name').waitFor();
  await page.waitForTimeout(700);
  await mark('signup-page', page.locator('form:has(#fullName)'));
  await type(page, mark, 'name', page.getByLabel('Full name'), 'Ayesha Khan');
  await type(page, mark, 'email', page.getByLabel('Email'), EMAIL);
  await type(page, mark, 'password', page.getByLabel('Password', { exact: true }), 'Careslot@2026');
  await click(page, mark, 'create-account', page.getByRole('button', { name: 'Create account' }));

  await page.waitForURL(/\/dashboard/);
  const panel = page.locator('section[aria-label="Chat with the booking assistant"]:visible');
  await mark('dashboard', panel);
  const times = panel.getByRole('group', { name: 'Free times' }).last();
  await times.waitFor({ timeout: 40000 });
  await page.waitForTimeout(600);
  await mark('reply', panel);
  await page.waitForTimeout(1800);

  await click(page, mark, 'time', times.getByRole('button').nth(1));
  const confirm = panel.getByRole('button', { name: 'Confirm', exact: true }).last();
  await confirm.waitFor({ timeout: 40000 });
  await page.waitForTimeout(800);
  await mark('confirm-card', panel);
  await page.waitForTimeout(1200);
  await click(page, mark, 'confirm', confirm);
  await panel.getByText(/^Assistant said: Booked!/).waitFor({ timeout: 40000 });
  await mark('booked', panel);
  await page.waitForTimeout(2800);

  const visit = page.locator('article').filter({ hasText: 'Dental Cleaning' }).first();
  await visit.waitFor();
  await page.mouse.move(700, 560, { steps: 25 });
  await mark('visit', visit);
  await page.waitForTimeout(2600);

  await click(page, mark, 'book-nav', page.getByRole('link', { name: 'Book', exact: true }));
  await page.waitForURL(/\/appointments\/new/);
  await page.getByRole('radio', { name: /Eye Exam/ }).waitFor();
  await page.waitForTimeout(700);
  await mark('form-page');
  await click(page, mark, 'service', page.getByRole('radio', { name: /Eye Exam/ }));
  const firstTime = page.locator('fieldset button').first();
  const nextDay = page.getByRole('button', { name: 'Try the next day' });
  for (let i = 0; i < 6 && !(await firstTime.isVisible()); i++) {
    await firstTime.or(nextDay).waitFor();
    if (await nextDay.isVisible()) await click(page, mark, `next-day-${i}`, nextDay);
  }
  await page.waitForTimeout(500);
  await click(page, mark, 'form-time', firstTime);
  await page.waitForTimeout(900);
  await click(page, mark, 'form-confirm', page.getByRole('button', { name: 'Confirm booking' }));
  await page.waitForURL(/\/dashboard/);
  await page.getByText(/^Booked: Eye Exam/).waitFor();
  await mark('form-booked');
  await page.waitForTimeout(2600);
  await mark('end');

  writeFileSync(new URL('marks.json', OUT), JSON.stringify(await finish(), null, 2));
}

// ---- Phone: a slow scroll through the landing page ----
{
  const { page, mark, finish } = await session('mobile', {
    ...devices['iPhone 13'],
    // The full screen, not the iPhone viewport minus browser bars. Playwright pads rather
    // than scales, so the video size must match the viewport exactly.
    viewport: { width: 390, height: 844 },
    videoSize: { width: 390, height: 844 },
  });
  await page.goto(BASE);
  await page.getByRole('group', { name: 'Free times' }).getByRole('button').first().waitFor();
  await page.waitForTimeout(2500);
  await mark('start');
  const height = await page.evaluate(() => document.body.scrollHeight - window.innerHeight);
  await smoothScroll(page, Math.min(height, 2600), 6500);
  await page.waitForTimeout(800);
  await mark('end');
  writeFileSync(new URL('mobile-marks.json', OUT), JSON.stringify(await finish(), null, 2));
}

await browser.close();
rmSync(TMP, { recursive: true, force: true });
console.log('recorded desktop.webm, mobile.webm, marks.json');
