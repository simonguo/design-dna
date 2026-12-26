import { locales } from './i18n.js';
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { sample } from './sample.js';

export async function launch(t = locales.en) {
  const options = { chromiumSandbox: true };
  if (process.env.DESIGN_DNA_BROWSER) {
    return chromium.launch({ ...options, executablePath: process.env.DESIGN_DNA_BROWSER });
  }
  for (const channel of ['chrome', 'msedge', undefined]) {
    try {
      return await chromium.launch({ ...options, channel });
    } catch (err) {
      if (!/not found|doesn't exist|not installed/i.test(err.message)) throw err;
    }
  }
  throw new Error(t.browser + ' "npx playwright-core install chromium"');
}

async function measure(browser, url, colorScheme, { wait, width, darkClass, scroll, t }) {
  const context = await browser.newContext({
    colorScheme,
    viewport: { width, height: 960 },
    acceptDownloads: false,
    serviceWorkers: 'block',
  });
  try {
    const page = await context.newPage();
    if (url) {
      let status;
      page.on('response', (r) => {
        if (r.request().isNavigationRequest() && r.frame() === page.mainFrame()) status = r.status();
      });
      const response = await page
        .goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
        .catch(() => {
          throw new Error(status >= 400 ? 'HTTP ' + status + ' · ' + t[colorScheme] : t.failed);
        });
      if (!response?.ok()) throw new Error(`HTTP ${response?.status() ?? '—'} · ${t[colorScheme]}`);
    } else {
      await page.setContent(await readFile(new URL('./studio.html', import.meta.url), 'utf8'));
    }
    await page.waitForLoadState('load', { timeout: 5000 }).catch(() => {});
    await page
      .waitForFunction(
        () =>
          document.body &&
          (document.body.innerText.trim() ||
            document.body.querySelector('img,svg,button,canvas,input,video')),
        null,
        { timeout: 2000 }
      )
      .catch(() => {});
    if (scroll) {
      for (let i = 0; i < 8; i++) {
        const moved = await page.evaluate(() => {
          const y = window.scrollY;
          window.scrollBy({ top: innerHeight * 0.85, behavior: 'instant' });
          return y !== window.scrollY;
        });
        if (!moved) break;
        await page.waitForTimeout(220);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }
    if (darkClass && colorScheme === 'dark') {
      await page.evaluate((name) => document.documentElement.classList.add(name), darkClass);
    }
    await page.evaluate(() =>
      Promise.race([document.fonts.ready.then(() => true), new Promise((r) => setTimeout(r, 2000))])
    );
    await page.waitForTimeout(wait);
    // Keep the sampler independent from libraries that patch DOM prototypes in the page.
    const session = await context.newCDPSession(page);
    const { frameTree } = await session.send('Page.getFrameTree');
    const { executionContextId } = await session.send('Page.createIsolatedWorld', {
      frameId: frameTree.frame.id,
    });
    const { result, exceptionDetails } = await session.send('Runtime.evaluate', {
      expression: '(' + sample.toString() + ')()',
      contextId: executionContextId,
      returnByValue: true,
      timeout: 15000,
    });
    if (exceptionDetails || !result.value?.elements) throw new Error(t.empty);
    return result.value;
  } finally {
    await context.close();
  }
}

export async function capture(
  url,
  { wait = 600, width = 1440, scroll = false, darkClass, t = locales.en } = {}
) {
  const browser = await launch(t);
  try {
    const options = { wait, width, scroll, darkClass, t };
    const [light, dark] = await Promise.all(
      ['light', 'dark'].map((mode) => measure(browser, url, mode, options))
    );
    return { light, dark };
  } finally {
    await browser.close();
  }
}
