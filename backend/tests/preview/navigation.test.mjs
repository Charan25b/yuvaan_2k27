import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('the published event appears in the listing and opens by client navigation', async t => {
  const origin = process.env.FRONTEND_URL;
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const bookUrl = '/?event=preview-soundcheck';
  const title = 'Preview Soundcheck';
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      if (text === 'PREVIEW SOUNDCHECK') window.drewPublishedTitle = true;
      return original.call(this, text, ...args);
    };
  });
  const canvasPage = await page.goto(origin + '/events');
  assert.equal(canvasPage.status(), 200);
  await page.waitForFunction(() => window.drewPublishedTitle);
  await page.goto(origin);
  const card = page.getByRole('button', { name: 'Open ' + title + ' book', exact: true });
  await card.waitFor();
  await page.evaluate(() => { window.previewNavigationMarker = true; });
  await card.click();
  await page.waitForURL(origin + bookUrl);
  const book = page.getByRole('dialog', { name: title + ' event details' });
  await book.getByRole('heading', { name: title, exact: true }).waitFor();
  assert.doesNotMatch(await book.innerText(), /Day null|Day undefined/);
  await book.locator('img').evaluate(image => image.decode());
  await page.keyboard.press('Escape');
  await page.waitForURL(origin + '/');
  assert.equal(await page.evaluate(() => window.previewNavigationMarker), true);
  assert.equal((await page.request.get(origin + '/events/battle-of-bands')).status(), 404);
  assert.equal((await page.request.get(origin + '/events/hack-yuvaan')).status(), 404);
});
