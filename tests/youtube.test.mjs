import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { fixture, launch, openFixture } from './helpers.mjs';

async function withFixture(name, url, run) {
  const profileDir = mkdtempSync(resolve(tmpdir(), 'no-wastime-'));
  const context = await launch(profileDir);
  try {
    const page = await openFixture(context, { url, html: fixture(name) });
    await run(page);
  } finally {
    await context.close();
    rmSync(profileDir, { recursive: true, force: true });
  }
}

async function assertShortsHidden(page) {
  await page.locator('a[href^="/shorts/"]').first().waitFor({ state: 'hidden', timeout: 5_000 });
}

test('Shorts cards vanish from the home feed while the rest stays usable', async () => {
  await withFixture('youtube-home.html', 'https://www.youtube.com/', async (page) => {
    await assertShortsHidden(page);

    assert.equal(await page.getByRole('link', { name: 'Normal video' }).isVisible(), true);
    assert.equal(await page.getByRole('button', { name: 'Like' }).isVisible(), true);
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Short one'), false, 'no placeholder is left behind');
    assert.equal(text.includes('Shorts shelf'), false, 'the shelf leaves no placeholder');
    assert.equal(page.url(), 'https://www.youtube.com/', 'nothing navigated away');
  });
});

test('Shorts cards vanish in the Shorts tab, search results and sidebar shelf', async () => {
  for (const url of ['https://www.youtube.com/shorts', 'https://www.youtube.com/shorts/']) {
    await withFixture('youtube-shorts-tab.html', url, async (page) => {
      await assertShortsHidden(page);
      assert.equal(await page.getByRole('link', { name: 'Normal video' }).isVisible(), true);
      assert.equal(page.url(), url, 'nothing navigated away');
    });
  }

  await withFixture('youtube-search.html', 'https://www.youtube.com/results?search_query=test', async (page) => {
    await assertShortsHidden(page);
    assert.equal(await page.getByRole('link', { name: 'Search normal video' }).isVisible(), true);
    assert.equal(await page.getByRole('button', { name: 'Filter' }).isVisible(), true);
    assert.equal(page.url(), 'https://www.youtube.com/results?search_query=test', 'nothing navigated away');
  });

  await withFixture('youtube-sidebar.html', 'https://www.youtube.com/watch?v=normal', async (page) => {
    await assertShortsHidden(page);
    assert.equal(await page.getByRole('link', { name: 'Up next' }).isVisible(), true);
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Shorts shelf'), false, 'the shelf leaves no placeholder');
    assert.equal(page.url(), 'https://www.youtube.com/watch?v=normal', 'nothing navigated away');
  });
});

test('Shorts cards added as the User scrolls are hidden', async () => {
  await withFixture('youtube-scroll.html', 'https://www.youtube.com/', async (page) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await assertShortsHidden(page);

    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Late Short'), false, 'no placeholder is left behind');
    assert.equal(page.url(), 'https://www.youtube.com/', 'nothing navigated away');
  });
});

test('a directly opened Short still plays', async () => {
  await withFixture('youtube-direct-short.html', 'https://www.youtube.com/shorts/direct', async (page) => {
    assert.equal(await page.getByRole('heading', { name: 'Direct Short' }).isVisible(), true);
    assert.equal(await page.locator('video').isVisible(), true, 'the Short is not hidden');
    assert.equal(page.url(), 'https://www.youtube.com/shorts/direct', 'nothing navigated away');
  });
});
