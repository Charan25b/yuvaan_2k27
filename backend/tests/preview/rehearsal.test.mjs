import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('edit an imported event, observe it in a second desk and publish its new URL', { timeout: 240000 }, async t => {
  const origin = process.env.FRONTEND_URL;
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const context = await browser.newContext();
  const editor = await context.newPage();
  await editor.goto(origin + '/admin/login');
  await editor.getByLabel('Email').fill(process.env.SUPERADMIN_EMAIL);
  await editor.getByLabel('Password').fill(process.env.SUPERADMIN_PASSWORD);
  await editor.getByRole('button', { name: 'Sign in' }).click();
  await editor.waitForURL(origin + '/admin');
  const observer = await context.newPage();
  for (const tab of [editor, observer]) {
    await tab.goto(origin + '/admin#events');
    await tab.getByText('Live', {exact: true}).waitFor();
  }
  const record = (page, title) => page.getByRole('row').filter({ has: page.getByRole('cell', {name: title, exact: true}) });
  // The preceding import test leaves fashion-show with this editorial change.
  await record(editor, 'Edited title').getByRole('button', { name: 'Open' }).click();
  await editor.getByRole('button', { name: 'Edit details' }).click();
  const title = 'Preview Soundcheck';
  await editor.getByLabel('Title', {exact: true}).fill(title);
  await editor.getByLabel('Slug').fill('preview-soundcheck');
  const year = new Date().getUTCFullYear() + 2;
  await editor.getByLabel('Start Time').fill(year + '-02-01T10:00');
  await editor.getByLabel('End Time').fill(year + '-02-01T12:00');
  await editor.getByRole('button', {name: 'Save'}).click();
  await record(observer, title).waitFor();
  await record(editor, title).getByRole('button', {name: 'Open'}).click();
  await editor.getByRole('button', {name: 'Change status'}).click();
  await editor.getByLabel('Status', {exact: true}).selectOption('PUBLISHED');
  await editor.getByRole('button', {name: 'Save'}).click();
  await record(observer, title).getByText('PUBLISHED', {exact: true}).waitFor();
  await editor.getByRole('button', {name: 'Publish', exact: true}).click();
  await observer.waitForFunction(() => document.querySelector('#publicationStatus').textContent.includes('All changes published'), undefined, {timeout: 180000});
  const visitor = await browser.newPage();
  const response = await visitor.goto(origin + '/events/preview-soundcheck');
  assert.equal(response.status(), 200);
  await visitor.getByRole('heading', {name: title, exact: true}).waitFor();
});
