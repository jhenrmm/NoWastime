import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withFixture } from './helpers.mjs';

async function assertShortsHidden(page) {
  await page.locator('a[href^="/shorts/"]').first().waitFor({ state: 'hidden', timeout: 5_000 });
}

test('Shorts cards vanish from the home feed while the rest stays usable', async () => {
  await withFixture({ name: 'youtube-home.html', url: 'https://www.youtube.com/' }, async (page) => {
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
    await withFixture({ name: 'youtube-shorts-tab.html', url }, async (page) => {
      await assertShortsHidden(page);
      assert.equal(await page.getByRole('link', { name: 'Normal video' }).isVisible(), true);
      assert.equal(page.url(), url, 'nothing navigated away');
    });
  }

  await withFixture({ name: 'youtube-search.html', url: 'https://www.youtube.com/results?search_query=test' }, async (page) => {
    await assertShortsHidden(page);
    assert.equal(await page.getByRole('link', { name: 'Search normal video' }).isVisible(), true);
    assert.equal(await page.getByRole('button', { name: 'Filter' }).isVisible(), true);
    assert.equal(page.url(), 'https://www.youtube.com/results?search_query=test', 'nothing navigated away');
  });

  await withFixture({ name: 'youtube-sidebar.html', url: 'https://www.youtube.com/watch?v=normal' }, async (page) => {
    await assertShortsHidden(page);
    assert.equal(await page.getByRole('link', { name: 'Up next' }).isVisible(), true);
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Shorts shelf'), false, 'the shelf leaves no placeholder');
    assert.equal(page.url(), 'https://www.youtube.com/watch?v=normal', 'nothing navigated away');
  });
});

test('Shorts cards added as the User scrolls are hidden', async () => {
  await withFixture({ name: 'youtube-scroll.html', url: 'https://www.youtube.com/' }, async (page) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await assertShortsHidden(page);

    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Late Short'), false, 'no placeholder is left behind');
    assert.equal(page.url(), 'https://www.youtube.com/', 'nothing navigated away');
  });
});

test('a directly opened Short still plays', async () => {
  await withFixture({ name: 'youtube-direct-short.html', url: 'https://www.youtube.com/shorts/direct' }, async (page) => {
    assert.equal(await page.getByRole('heading', { name: 'Direct Short' }).isVisible(), true);
    assert.equal(await page.locator('video').isVisible(), true, 'the Short is not hidden');
    assert.equal(page.url(), 'https://www.youtube.com/shorts/direct', 'nothing navigated away');
  });
});
