import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const dist = path.join(root, 'dist-e2e');
const screenshots = path.join(root, 'docs', 'screenshots');
const WEBSITE = 'http://localhost:4020';

const VIDEO_1 = 'dQw4w9WgXcQ';
const VIDEO_2 = 'abcDEF12_-3';
const FIRST_LINE = 'The US has shaped the world around you.';
const FIRST_LINE_MY = 'အမေရိကန်သည် သင့်ပတ်ဝန်းကျင်ရှိ ကမ္ဘာကို ပုံဖော်ခဲ့သည်။';

// A stand-in for a YouTube watch page with the parts the extension uses: the
// right-hand column (#secondary), the player, and the title. Playwright serves it
// for www.youtube.com, so the tests never load the real site. Like YouTube, it
// sets the root font size to 10px.
const FAKE_WATCH_PAGE = `<!doctype html>
<html style="font-size:10px"><head><title>Test video - YouTube</title>
<style>
  body { margin: 0; background: #0f0f0f; color: #fff; font-family: Roboto, Arial, sans-serif; }
  ytd-watch-flexy { display: flex; gap: 24px; padding: 24px; }
  #primary { flex: 1; }
  #movie_player { width: 100%; aspect-ratio: 16 / 9; background: #222; border-radius: 12px; }
  #secondary { width: 402px; flex: none; }
  .rec { height: 94px; margin-bottom: 8px; background: #272727; border-radius: 8px; }
</style></head>
<body>
  <ytd-watch-flexy>
    <div id="primary">
      <div id="movie_player"><video class="html5-main-video"></video></div>
      <ytd-watch-metadata><h1 style="font-size:2rem">Test video</h1></ytd-watch-metadata>
    </div>
    <div id="secondary"><div id="secondary-inner">
      <div class="rec"></div><div class="rec"></div><div class="rec"></div><div class="rec"></div>
    </div></div>
  </ytd-watch-flexy>
</body></html>`;

let context: BrowserContext;

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  if (!existsSync(path.join(dist, 'manifest.json'))) throw new Error('dist-e2e/ not found: run `npm run build:e2e`');
  context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
    viewport: { width: 1280, height: 860 },
  });
  await context.route('https://www.youtube.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: FAKE_WATCH_PAGE }),
  );
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'https://www.youtube.com' });
  if (context.serviceWorkers().length === 0) await context.waitForEvent('serviceworker');
});

test.afterAll(async () => {
  await context?.close();
});

/** Signs in or out on the (stub) website, in its own tab, like a user would. */
async function website(pathname: '/login' | '/logout') {
  const page = await context.newPage();
  await page.goto(`${WEBSITE}${pathname}`);
  await page.close();
}

/**
 * Plays the toolbar icon's part: the background worker sends the toggle message.
 * Without a real click the worker cannot read tab URLs, so it tries every tab;
 * only the YouTube tab has the content script.
 */
async function clickToolbarIcon() {
  const worker = context.serviceWorkers()[0]!;
  const delivered = await worker.evaluate(async () => {
    const tabs = await chrome.tabs.query({});
    const results = await Promise.allSettled(tabs.map((t) => chrome.tabs.sendMessage(t.id!, { type: 'toggle-panel' })));
    return results.filter((r) => r.status === 'fulfilled').length;
  });
  expect(delivered).toBe(1);
}

/** YouTube's in-page navigation to another URL. */
async function navigateInPage(page: Page, pathAndQuery: string) {
  await page.evaluate((to: string) => {
    history.pushState({}, '', to);
    document.dispatchEvent(new Event('yt-navigate-finish'));
  }, pathAndQuery);
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

function shot(name: string): string {
  mkdirSync(screenshots, { recursive: true });
  return path.join(screenshots, name);
}

test('manifest: activeTab, YouTube content script, host access to the website only', () => {
  const manifest = JSON.parse(readFileSync(path.join(dist, 'manifest.json'), 'utf8'));
  expect(manifest.permissions).toEqual(['activeTab']);
  expect(manifest.host_permissions).toEqual([`${WEBSITE}/*`]);
  expect(manifest.content_scripts.map((script: { matches: string[] }) => script.matches)).toEqual([
    ['https://www.youtube.com/*'],
  ]);
});

test('no secrets in the built extension', () => {
  const files = ['manifest.json', ...readdirSync(path.join(dist, 'assets')).map((f) => `assets/${f}`)];
  for (const file of files) {
    const text = readFileSync(path.join(dist, file), 'utf8');
    expect(text, file).not.toMatch(/x-api-key|API_KEY|JWT_SECRET/);
  }
});

test('a guest sees the sign-in message; signing in on the website shows the transcript', async () => {
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(`https://www.youtube.com/watch?v=${VIDEO_1}`);
  const panel = page.getByRole('region', { name: 'TranscriptAI' });

  await expect(panel.getByRole('heading', { name: 'Sign in to see the transcript' })).toBeVisible();
  await expect(panel.getByRole('list', { name: 'Transcript' })).toHaveCount(0);
  await expect(panel.getByRole('button', { name: 'Chat with us' })).toBeVisible();
  await page.screenshot({ path: shot('v1-guest.png') });

  await website('/login');
  await page.bringToFront();
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(panel.getByRole('button', { name: 'Play from 00:04' })).toBeVisible();
  await page.close();
  expect(errors).toEqual([]);
});

test('signed in: transcript, seek, copy, translate, scroll, video switch, sign-out', async () => {
  await website('/login');
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(`https://www.youtube.com/watch?v=${VIDEO_1}`);
  const panel = page.getByRole('region', { name: 'TranscriptAI' });
  await expect(panel).toBeVisible();

  expect(await page.evaluate(() => document.querySelector('#secondary-inner')?.firstElementChild?.id)).toBe(
    'transcriptai-panel',
  );

  // Loads automatically, with [mm:ss] timestamps and roomy text.
  const first = panel.getByRole('button', { name: 'Play from 00:04' });
  await expect(first).toHaveText('[00:04]');
  const firstText = panel.getByText(FIRST_LINE).first();
  await expect(firstText).toBeVisible();
  expect(await firstText.evaluate((el) => getComputedStyle(el).fontSize)).toBe('15px');
  await expect(panel.getByText(/summary|insight/i)).toHaveCount(0);
  await page.screenshot({ path: shot('v1-transcript.png') });

  // Long transcripts scroll inside the panel; the panel stays the player's height.
  const scroller = panel.getByRole('list', { name: 'Transcript' }).locator('xpath=..');
  const sizes = await scroller.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
  expect(sizes.scroll).toBeGreaterThan(sizes.client);
  expect(await panel.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(860);

  // Click-to-seek moves YouTube's player: [00:19] is the second line.
  await panel.getByRole('button', { name: 'Play from 00:19' }).click();
  await expect.poll(() => page.evaluate(() => document.querySelector('video')!.currentTime)).toBe(19);

  // Copy with and without timestamps, read back from the real clipboard.
  await panel.getByRole('button', { name: 'Copy with timestamp' }).click();
  await expect(panel.getByText('Copied')).toBeVisible();
  let copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.split('\n')[0]).toBe(`[00:04] ${FIRST_LINE}`);
  expect(copied.split('\n')).toHaveLength(120);

  await panel.getByRole('button', { name: 'Copy options' }).click();
  await page.screenshot({ path: shot('v1-copy-menu.png') });
  await panel.getByRole('menuitemradio', { name: 'Copy without timestamp' }).click();
  copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.split('\n')[0]).toBe(FIRST_LINE);

  // Translate to Burmese: loading, then Burmese text not clipped; the original stays.
  const select = panel.getByRole('combobox', { name: 'Transcript language' });
  await select.selectOption('my');
  await expect(panel.getByText(/Translating to Burmese/)).toBeVisible();
  const burmese = panel.getByText(FIRST_LINE_MY).first();
  await expect(burmese).toBeVisible();
  const box = await burmese.evaluate((el) => ({
    scroll: el.scrollHeight,
    client: el.clientHeight,
    lineHeight: getComputedStyle(el).lineHeight,
  }));
  expect(box.scroll).toBeLessThanOrEqual(box.client);
  expect(box.lineHeight).toBe('30px');
  await page.screenshot({ path: shot('v1-burmese.png') });

  await select.selectOption('original');
  await expect(firstText).toBeVisible();

  // A failed translation shows the website's message; the original still works.
  await select.selectOption('de');
  await expect(panel.getByRole('alert')).toContainText('Could not translate');
  await select.selectOption('original');
  await expect(first).toBeVisible();

  // Toolbar icon hides and shows.
  await clickToolbarIcon();
  await expect(page.getByRole('button', { name: /Show transcript/ })).toBeVisible();
  await clickToolbarIcon();
  await expect(panel).toBeVisible();

  // Next video: its transcript loads, in the original language.
  await navigateInPage(page, `/watch?v=${VIDEO_2}`);
  await expect(select).toHaveValue('original');
  await expect(first).toBeVisible();

  // A video without captions shows the backend's message.
  await navigateInPage(page, '/watch?v=nocaption00');
  await expect(panel.getByRole('alert')).toContainText('This video has no captions.');

  // Signed out on the website: the next request shows the guest view.
  await website('/logout');
  await page.bringToFront();
  await navigateInPage(page, `/watch?v=${VIDEO_1}`);
  await expect(panel.getByRole('heading', { name: 'Sign in to see the transcript' })).toBeVisible();

  expect(errors).toEqual([]);
});
