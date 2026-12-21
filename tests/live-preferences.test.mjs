import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixture, openFixture, withFixtureAndPopup } from './helpers.mjs';

const instagramRoute = 'https://www.instagram.com/**';

test('master Preference hides and reveals Shorts and Reels on open pages', async () => {
  await withFixtureAndPopup(
    { name: 'youtube-home.html', url: 'https://www.youtube.com/' },
    async (youtube, popup, context) => {
      const instagram = await openFixture(context, {
        url: 'https://www.instagram.com/',
        html: fixture('instagram-home.html'),
        route: instagramRoute,
      });

      const shorts = youtube.locator('a[href^="/shorts/"]').first();
      const reel = instagram.getByRole('link', { name: 'Home Reel one' });
      const sidebar = instagram.locator('a[href="/reels/"]');
      const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });

      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });
      await sidebar.waitFor({ state: 'hidden', timeout: 5_000 });

      await master.uncheck();

      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await reel.waitFor({ state: 'visible', timeout: 5_000 });
      await sidebar.waitFor({ state: 'visible', timeout: 5_000 });
      assert.equal(youtube.url(), 'https://www.youtube.com/', 'YouTube page did not reload');
      assert.equal(instagram.url(), 'https://www.instagram.com/', 'Instagram page did not reload');

      await master.check();

      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await reel.waitFor({ state: 'hidden', timeout: 5_000 });
      await sidebar.waitFor({ state: 'hidden', timeout: 5_000 });
    },
  );
});

test('each Platform Preference controls only its own cards on open pages', async () => {
  await withFixtureAndPopup(
    { name: 'youtube-home.html', url: 'https://www.youtube.com/' },
    async (youtube, popup, context) => {
      const instagram = await openFixture(context, {
        url: 'https://www.instagram.com/',
        html: fixture('instagram-home.html'),
        route: instagramRoute,
      });

      const shorts = youtube.locator('a[href^="/shorts/"]').first();
      const reel = instagram.getByRole('link', { name: 'Home Reel one' });
      const sidebar = instagram.locator('a[href="/reels/"]');
      const youtubeToggle = popup.getByRole('checkbox', { name: 'YouTube Shorts' });
      const instagramToggle = popup.getByRole('checkbox', { name: 'Instagram Reels' });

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
      assert.equal(youtube.url(), 'https://www.youtube.com/', 'YouTube page did not reload');
      assert.equal(instagram.url(), 'https://www.instagram.com/', 'Instagram page did not reload');
    },
  );
});
