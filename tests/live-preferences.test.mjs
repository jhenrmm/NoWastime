import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixture, openFixture, withFixture } from './helpers.mjs';

const instagramRoute = 'https://www.instagram.com/**';
const youtubeFixture = { name: 'youtube-home.html', url: 'https://www.youtube.com/' };

async function openInstagram(context) {
  return openFixture(context, {
    url: 'https://www.instagram.com/',
    html: fixture('instagram-home.html'),
    route: instagramRoute,
  });
}

function views(youtube, instagram) {
  return {
    shorts: youtube.locator('a[href^="/shorts/"]').first(),
    reel: instagram.getByRole('link', { name: 'Home Reel one' }),
    sidebar: instagram.locator('a[href="/reels/"]'),
  };
}

async function markPages(...pages) {
  for (const page of pages) {
    await page.evaluate(() => {
      window.__noWastimeFixtureMarker = 'kept';
    });
  }
}

async function assertNotReloaded(...pages) {
  for (const page of pages) {
    assert.equal(
      await page.evaluate(() => window.__noWastimeFixtureMarker),
      'kept',
      'the fixture page was not reloaded',
    );
  }
}

test('master Preference hides both Platforms even when their Preferences are off', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup, context) => {
      const instagram = await openInstagram(context);
      const { shorts, reel, sidebar } = views(youtube, instagram);
      const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });
      const youtubeToggle = popup.getByRole('checkbox', { name: 'YouTube Shorts' });
      const instagramToggle = popup.getByRole('checkbox', { name: 'Instagram Reels' });

      await markPages(youtube, instagram);
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });

      await youtubeToggle.uncheck();
      await instagramToggle.uncheck();
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });
      await sidebar.waitFor({ state: 'hidden', timeout: 5_000 });

      await master.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await reel.waitFor({ state: 'visible', timeout: 5_000 });
      await sidebar.waitFor({ state: 'visible', timeout: 5_000 });

      await master.check();
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });
      await sidebar.waitFor({ state: 'hidden', timeout: 5_000 });
      await assertNotReloaded(youtube, instagram);
    },
    { popup: true },
  );
});

test('blocked URLs stay usable when hiding is off for that Platform', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup, context) => {
      const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });
      const youtubeToggle = popup.getByRole('checkbox', { name: 'YouTube Shorts' });
      const instagramToggle = popup.getByRole('checkbox', { name: 'Instagram Reels' });

      await master.uncheck();
      await youtubeToggle.uncheck();
      await instagramToggle.uncheck();

      const shortUrl = 'https://www.youtube.com/shorts/U31iYQUlyoU';
      await youtube.goto(shortUrl);
      await youtube.waitForTimeout(500);
      assert.equal(youtube.url(), shortUrl, 'the Short is usable with hiding off');

      const reelUrl = 'https://www.instagram.com/reels/DhNwAAQR8xC/';
      const reel = await openFixture(context, {
        url: reelUrl,
        html: fixture('instagram-direct-reel.html'),
        route: instagramRoute,
      });
      await reel.waitForTimeout(500);
      assert.equal(reel.url(), reelUrl, 'the Reel is usable with hiding off');
    },
    { popup: true },
  );
});

test('master Preference off keeps hiding while a Platform Preference is on', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup, context) => {
      const instagram = await openInstagram(context);
      const { shorts, reel, sidebar } = views(youtube, instagram);
      const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });
      const youtubeToggle = popup.getByRole('checkbox', { name: 'YouTube Shorts' });
      const instagramToggle = popup.getByRole('checkbox', { name: 'Instagram Reels' });

      await markPages(youtube, instagram);
      await master.uncheck();
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });

      await popup.reload();
      assert.equal(await master.isChecked(), false, 'master stays off after popup reopening');
      assert.equal(await youtubeToggle.isChecked(), true, 'the Platform Preference stays on');
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });

      await youtubeToggle.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });

      await instagramToggle.uncheck();
      await reel.waitFor({ state: 'visible', timeout: 5_000 });
      await sidebar.waitFor({ state: 'visible', timeout: 5_000 });
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await assertNotReloaded(youtube, instagram);
    },
    { popup: true },
  );
});
