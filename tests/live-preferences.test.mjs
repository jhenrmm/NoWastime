import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withFixture } from './helpers.mjs';

const youtubeFixture = { name: 'youtube-home.html', url: 'https://www.youtube.com/' };

async function markPage(page) {
  await page.evaluate(() => {
    window.__noWastimeFixtureMarker = 'kept';
  });
}

async function assertNotReloaded(page) {
  assert.equal(
    await page.evaluate(() => window.__noWastimeFixtureMarker),
    'kept',
    'the fixture page was not reloaded',
  );
}

test('master Preference hides and reveals Shorts on an open page', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup) => {
      const shorts = youtube.locator('a[href^="/shorts/"]').first();
      const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });

      await markPage(youtube);
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });

      await master.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });

      await master.check();
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await assertNotReloaded(youtube);
    },
    { popup: true },
  );
});

test('YouTube Preference controls only its own Hidden Cards on an open page', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup) => {
      const shorts = youtube.locator('a[href^="/shorts/"]').first();
      const youtubeToggle = popup.getByRole('checkbox', { name: 'YouTube Shorts' });

      await markPage(youtube);
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });

      await youtubeToggle.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });

      await youtubeToggle.check();
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });
      await assertNotReloaded(youtube);
    },
    { popup: true },
  );
});

test('YouTube Preference combines with master without reloading the fixture page', async () => {
  await withFixture(
    youtubeFixture,
    async (youtube, popup) => {
      const shorts = youtube.locator('a[href^="/shorts/"]').first();
      const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });
      const youtubeToggle = popup.getByRole('checkbox', { name: 'YouTube Shorts' });

      await markPage(youtube);
      await youtubeToggle.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });

      await popup.reload();
      assert.equal(await youtubeToggle.isChecked(), false, 'the live change survives popup reopening');

      await master.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });

      await youtubeToggle.check();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });

      await master.check();
      await shorts.waitFor({ state: 'hidden', timeout: 5_000 });

      await youtubeToggle.uncheck();
      await shorts.waitFor({ state: 'visible', timeout: 5_000 });
      await assertNotReloaded(youtube);
    },
    { popup: true },
  );
});
