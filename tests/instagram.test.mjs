import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withFixture as withPageFixture } from './helpers.mjs';

const instagramRoute = 'https://www.instagram.com/**';
const withFixture = (name, url, run) => withPageFixture({ name, url, route: instagramRoute }, run);

async function assertReelsHidden(page, names) {
  for (const name of names) {
    await page.locator('a', { hasText: name }).waitFor({ state: 'hidden', timeout: 5_000 });
  }
}

test('Reels cards vanish from the home feed while other content stays usable', async () => {
  await withFixture('instagram-home.html', 'https://www.instagram.com/', async (page) => {
    await assertReelsHidden(page, ['Home Reel one', 'Home Reel with post', 'Home Reel no article']);

    assert.equal(await page.getByRole('link', { name: 'Home post' }).isVisible(), true);
    assert.equal(await page.getByRole('link', { name: 'Mentioned Reel' }).isVisible(), true, 'a post mentioning a Reel stays usable');
    assert.equal(await page.getByRole('link', { name: 'Home', exact: true }).isVisible(), true);
    assert.equal(await page.getByRole('link', { name: 'Explore', exact: true }).isVisible(), true);
    await page.locator('a[href="/reels/"]').waitFor({ state: 'hidden', timeout: 5_000 });
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Home Reel one'), false, 'no placeholder is left behind');
    assert.equal(text.includes('Home Reel with post'), false, 'no placeholder is left behind');
    assert.equal(text.includes('Home Reel no article'), false, 'no placeholder is left behind');
    assert.equal(page.url(), 'https://www.instagram.com/', 'nothing navigated away');
  });
});

test('Reels cards added as the User scrolls are hidden', async () => {
  await withFixture('instagram-scroll.html', 'https://www.instagram.com/', async (page) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const laterPost = page.getByRole('link', { name: 'Later post' });
    await laterPost.waitFor({ state: 'visible', timeout: 5_000 });
    await assertReelsHidden(page, ['Later Reel']);

    assert.equal(await laterPost.isVisible(), true);
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Later Reel'), false, 'no placeholder is left behind');
    assert.equal(page.url(), 'https://www.instagram.com/', 'nothing navigated away');
  });
});

test('blocked Instagram Reels URLs redirect to the Platform home', async () => {
  await withFixture('instagram-direct-reel.html', 'https://www.instagram.com/', async (page) => {
    const blockedUrls = [
      'https://www.instagram.com/reels',
      'https://www.instagram.com/reels/',
      'https://www.instagram.com/reel/direct-one/',
      'https://www.instagram.com/reels/DhNwAAQR8xC/',
      'https://www.instagram.com/reels/DgO8vQXtFul',
      'https://www.instagram.com/reels/DgO8vQXtFul/',
    ];

    for (const url of blockedUrls) {
      await page.goto(url);
      await page.waitForURL('https://www.instagram.com/', { timeout: 5_000 });
      assert.equal(page.url(), 'https://www.instagram.com/', `${url} redirects home`);
    }
  });
});

test('direct navigation to a specific Instagram Reel URL redirects to the Platform home', async () => {
  await withFixture('instagram-direct-reel.html', 'https://www.instagram.com/reels/DgO8vQXtFul/', async (page) => {
    await page.waitForURL('https://www.instagram.com/', { timeout: 5_000 });
    assert.equal(page.url(), 'https://www.instagram.com/', 'the Reel URL redirects home on direct load');
  });
});

test('Instagram audio URLs under /reels/ stay usable', async () => {
  await withFixture('instagram-direct-reel.html', 'https://www.instagram.com/', async (page) => {
    const url = 'https://www.instagram.com/reels/audio/247130062568840/';
    await page.goto(url);
    await page.waitForTimeout(500);
    assert.equal(page.url(), url, 'audio is not a blocked Reel URL');
  });
});

test('in-app navigation to a blocked Reel redirects to the Platform home', async () => {
  await withFixture('instagram-direct-reel.html', 'https://www.instagram.com/', async (page) => {
    await page.evaluate(() => history.pushState({}, '', '/reels/in-app'));
    await page.waitForURL('https://www.instagram.com/', { timeout: 5_000 });
    assert.equal(page.url(), 'https://www.instagram.com/', 'the in-app navigation redirects home');
  });
});

test('navigation via a captured native history method still redirects', async () => {
  await withFixture('instagram-direct-reel.html', 'https://www.instagram.com/', async (page) => {
    await page.evaluate(() => window.__capturedPushState({}, '', '/reels/DecYYrIxcnp/'));
    await page.waitForURL('https://www.instagram.com/', { timeout: 5_000 });
    assert.equal(page.url(), 'https://www.instagram.com/', 'the Reel URL redirects home even when history is bypassed');
  });
});

test('Reels cards vanish from the Explore page while other content stays usable', async () => {
  await withFixture('instagram-explore.html', 'https://www.instagram.com/explore/', async (page) => {
    await assertReelsHidden(page, ['Explore Reel one', 'Explore Reel two', 'Explore Reel three']);

    assert.equal(await page.getByRole('link', { name: 'Explore post' }).isVisible(), true);
    assert.equal(await page.getByRole('link', { name: 'Home', exact: true }).isVisible(), true);
    assert.equal(await page.getByRole('link', { name: 'Explore', exact: true }).isVisible(), true);
    await page.locator('a[href="/reels/"]').waitFor({ state: 'hidden', timeout: 5_000 });
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Explore Reel one'), false, 'no placeholder is left behind');
    assert.equal(text.includes('Explore Reel two'), false, 'no placeholder is left behind');
    assert.equal(text.includes('Explore Reel three'), false, 'no placeholder is left behind');
    assert.equal(page.url(), 'https://www.instagram.com/explore/', 'nothing navigated away');
  });
});
