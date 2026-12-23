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

test('Shorts cards vanish in search results and the sidebar shelf', async () => {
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

test('blocked YouTube Shorts URLs redirect to the Platform home', async () => {
  await withFixture({ name: 'youtube-direct-short.html', url: 'https://www.youtube.com/' }, async (page) => {
    const blockedUrls = [
      'https://www.youtube.com/shorts',
      'https://www.youtube.com/shorts/',
      'https://www.youtube.com/shorts/U31iYQUlyoU',
    ];

    for (const url of blockedUrls) {
      await page.goto(url);
      await page.waitForURL('https://www.youtube.com/', { timeout: 5_000 });
      assert.equal(page.url(), 'https://www.youtube.com/', `${url} redirects home`);
    }
  });
});

test('in-app navigation to a blocked Short redirects to the Platform home', async () => {
  await withFixture({ name: 'youtube-direct-short.html', url: 'https://www.youtube.com/' }, async (page) => {
    await page.evaluate(() => history.pushState({}, '', '/shorts/in-app'));
    await page.waitForURL('https://www.youtube.com/', { timeout: 5_000 });
    assert.equal(page.url(), 'https://www.youtube.com/', 'the in-app navigation redirects home');
  });
});

test('YouTube SPA navigate event to a blocked Short redirects to the Platform home', async () => {
  await withFixture({ name: 'youtube-direct-short.html', url: 'https://www.youtube.com/' }, async (page) => {
    await page.evaluate(() => {
      history.pushState({}, '', '/shorts/spa-event');
      window.dispatchEvent(new Event('yt-navigate-finish'));
    });
    await page.waitForURL('https://www.youtube.com/', { timeout: 5_000 });
    assert.equal(page.url(), 'https://www.youtube.com/', 'the SPA navigation redirects home');
  });
});
