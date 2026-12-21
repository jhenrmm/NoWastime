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

test('master Preference hides and reveals Shorts and Reels on open pages', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup, context) => {
      const instagram = await openInstagram(context);
      const { shorts, reel, sidebar } = views(youtube, instagram);
      const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });

      await markPages(youtube, instagram);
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

test('each Platform Preference controls only its own Hidden Cards on open pages', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup, context) => {
      const instagram = await openInstagram(context);
      const { shorts, reel, sidebar } = views(youtube, instagram);
      const youtubeToggle = popup.getByRole('checkbox', { name: 'YouTube Shorts' });
      const instagramToggle = popup.getByRole('checkbox', { name: 'Instagram Reels' });

      await markPages(youtube, instagram);
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });

      await youtubeToggle.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });

      await youtubeToggle.check();
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });

      await instagramToggle.uncheck();
      await reel.waitFor({ state: 'visible', timeout: 5_000 });
      await sidebar.waitFor({ state: 'visible', timeout: 5_000 });
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });

      await instagramToggle.check();
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });
      await sidebar.waitFor({ state: 'hidden', timeout: 5_000 });
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await assertNotReloaded(youtube, instagram);
    },
    { popup: true },
  );
});

test('Platform Preferences combine with master without reloading the fixture pages', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup, context) => {
      const instagram = await openInstagram(context);
      const { shorts, reel, sidebar } = views(youtube, instagram);
      const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });
      const youtubeToggle = popup.getByRole('checkbox', { name: 'YouTube Shorts' });
      const instagramToggle = popup.getByRole('checkbox', { name: 'Instagram Reels' });

      await markPages(youtube, instagram);
      await youtubeToggle.uncheck();
      await instagramToggle.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await reel.waitFor({ state: 'visible', timeout: 5_000 });
      await sidebar.waitFor({ state: 'visible', timeout: 5_000 });

      await popup.reload();
      assert.equal(await youtubeToggle.isChecked(), false, 'the live change survives popup reopening');
      assert.equal(await instagramToggle.isChecked(), false, 'the live change survives popup reopening');

      await master.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await reel.waitFor({ state: 'visible', timeout: 5_000 });

      await youtubeToggle.check();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });

      await master.check();
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'visible', timeout: 5_000 });

      await youtubeToggle.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await reel.waitFor({ state: 'visible', timeout: 5_000 });

      await instagramToggle.check();
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });
      await sidebar.waitFor({ state: 'hidden', timeout: 5_000 });
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await assertNotReloaded(youtube, instagram);
    },
    { popup: true },
  );
});
