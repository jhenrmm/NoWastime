import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const extensionPath = resolve('dist').replace(/\\/g, '/');

export async function launch(profileDir) {
  return chromium.launchPersistentContext(profileDir, {
    headless: false,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
      '--no-first-run',
      '--no-default-browser-check',
    ],
  });
}

export async function extensionId(context) {
  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker', { timeout: 10_000 }));
  return new URL(worker.url()).host;
}

export async function openPopup(context) {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${await extensionId(context)}/popup.html`);
  return page;
}

export async function openFixture(context, { url, html, route = 'https://www.youtube.com/**' }) {
  const page = await context.newPage();
  await page.route(route, (intercepted) =>
    intercepted.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }),
  );
  await page.goto(url);
  return page;
}

export function fixture(name) {
  return readFileSync(resolve('tests/fixtures', name), 'utf8');
}

export async function withFixture({ name, url, route }, run) {
  const profileDir = mkdtempSync(resolve(tmpdir(), 'no-wastime-'));
  const context = await launch(profileDir);
  try {
    const page = await openFixture(context, { url, html: fixture(name), route });
    await run(page);
  } finally {
    await context.close();
    rmSync(profileDir, { recursive: true, force: true });
  }
}

export async function withFixtureAndPopup({ name, url, route }, run) {
  const profileDir = mkdtempSync(resolve(tmpdir(), 'no-wastime-'));
  const context = await launch(profileDir);
  try {
    const page = await openFixture(context, { url, html: fixture(name), route });
    const popup = await openPopup(context);
    await run(page, popup, context);
  } finally {
    await context.close();
    rmSync(profileDir, { recursive: true, force: true });
  }
}
