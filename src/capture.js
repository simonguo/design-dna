import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { sample } from './sample.js';

export async function launch() {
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
  throw new Error('Install Chrome or run "npx playwright-core install chromium", then retry.');
}

export async function capture(url, { wait = 600, width = 1440 } = {}) {
  const browser = await launch();
  const modes = {};
  try {
    for (const colorScheme of ['light', 'dark']) {
      const context = await browser.newContext({
        colorScheme, viewport: { width, height: 960 }, acceptDownloads: false,
        serviceWorkers: 'block'
      });
      const page = await context.newPage();
      if (url) {
        const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        if (!response?.ok()) throw new Error(`Page returned HTTP ${response?.status() ?? 'error'} (${colorScheme})`);
      } else {
        await page.setContent(await readFile(new URL('./studio.html', import.meta.url), 'utf8'));
      }
      await page.waitForLoadState('load', { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(wait);
      const result = await page.evaluate(sample);
      if (!result.elements) throw new Error(`No visible elements in the ${colorScheme} view`);
      modes[colorScheme] = result;
      await context.close();
    }
    return modes;
  } finally {
    await browser.close();
  }
}
