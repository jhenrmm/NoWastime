import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { fixture, launch, openFixture } from './helpers.mjs';

const instagramRoute = 'https://www.instagram.com/**';

async function withFixture(name, url, run) {
  const profileDir = mkdtempSync(resolve(tmpdir(), 'no-wastime-'));
  const context = await launch(profileDir);
  try {
    const page = await openFixture(context, { url, html: fixture(name), route: instagramRoute });
    await run(page);
  } finally {
    await context.close();
    rmSync(profileDir, { recursive: true, force: true });
  }
}

async function assertReelsHidden(page, names) {
  for (const name of names) {
    await page.locator('a', { hasText: name }).waitFor({ state: 'hidden', timeout: 5_000 });
  }
}

test('Reels cards vanish from the Reels feed while other content stays usable', async () => {
  await withFixture('instagram-reels.html', 'https://www.instagram.com/reels/', async (page) => {
    await assertReelsHidden(page, ['Reel one', 'Reel two']);

    assert.equal(await page.getByRole('link', { name: 'Normal post' }).isVisible(), true);
    assert.equal(await page.getByRole('link', { name: 'Reels tab' }).isVisible(), true, 'navigation stays usable');
    assert.equal(await page.getByRole('button', { name: 'Like' }).isVisible(), true);
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Reel one'), false, 'no placeholder is left behind');
    assert.equal(text.includes('Reel two'), false, 'no placeholder is left behind');
    assert.equal(page.url(), 'https://www.instagram.com/reels/', 'nothing navigated away');
  });
});

test('Reels cards vanish from the home feed too', async () => {
  await withFixture('instagram-home.html', 'https://www.instagram.com/', async (page) => {
    await assertReelsHidden(page, ['Home Reel']);

    assert.equal(await page.getByRole('link', { name: 'Home post' }).isVisible(), true);
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Home Reel'), false, 'no placeholder is left behind');
    assert.equal(page.url(), 'https://www.instagram.com/', 'nothing navigated away');
  });
});

test('Reels cards added as the User scrolls are hidden', async () => {
  await withFixture('instagram-scroll.html', 'https://www.instagram.com/reels/', async (page) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const laterPost = page.getByRole('link', { name: 'Later post' });
    await laterPost.waitFor({ state: 'visible', timeout: 5_000 });
    await assertReelsHidden(page, ['Later Reel']);

    assert.equal(await laterPost.isVisible(), true);
    const text = await page.locator('body').innerText();
    assert.equal(text.includes('Later Reel'), false, 'no placeholder is left behind');
    assert.equal(page.url(), 'https://www.instagram.com/reels/', 'nothing navigated away');
  });
});

test('a directly opened Reel still plays', async () => {
  for (const url of ['https://www.instagram.com/reel/direct-one/', 'https://www.instagram.com/reels/direct-two/']) {
    await withFixture('instagram-direct-reel.html', url, async (page) => {
      assert.equal(await page.getByRole('heading', { name: 'Direct Reel' }).isVisible(), true);
      assert.equal(await page.locator('video').isVisible(), true, 'the Reel is not hidden');
      assert.equal(await page.getByRole('link', { name: 'Suggested Reel' }).isVisible(), true);
      assert.equal(await page.getByRole('link', { name: 'Reels tab' }).isVisible(), true);
      assert.equal(page.url(), url, 'nothing navigated away');
    });
  }
});
