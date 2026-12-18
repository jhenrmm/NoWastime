import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { launch, openPopup } from './helpers.mjs';

const fixtureUrl = pathToFileURL(resolve('tests/fixtures/blank.html')).href;

test('a User sees all Preferences on by default and can change one', async () => {
  const profileDir = mkdtempSync(resolve(tmpdir(), 'no-wastime-'));
  const context = await launch(profileDir);
  try {
    const page = await context.newPage();
    await page.goto(fixtureUrl);

    const popup = await openPopup(context);
    const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });
    const youtube = popup.getByRole('checkbox', { name: 'YouTube Shorts' });
    const instagram = popup.getByRole('checkbox', { name: 'Instagram Reels' });

    assert.equal(await master.isChecked(), true, 'master Preference is on by default');
    assert.equal(await youtube.isChecked(), true, 'YouTube Preference is on by default');
    assert.equal(await instagram.isChecked(), true, 'Instagram Preference is on by default');

    await youtube.uncheck();
    await popup.reload();

    assert.equal(await youtube.isChecked(), false, 'the changed Preference is shown after reopening the popup');
    assert.equal(await instagram.isChecked(), true, 'the other Platform Preference is unchanged');
  } finally {
    await context.close();
    rmSync(profileDir, { recursive: true, force: true });
  }
});

test('Preferences survive a browser restart', async () => {
  const profileDir = mkdtempSync(resolve(tmpdir(), 'no-wastime-'));
  let context = await launch(profileDir);
  try {
    const popup = await openPopup(context);
    const instagram = popup.getByRole('checkbox', { name: 'Instagram Reels' });
    const master = popup.getByRole('checkbox', { name: 'Hide all Short-form Video' });
    await instagram.uncheck();
    await master.uncheck();
    await popup.reload();
    assert.equal(await instagram.isChecked(), false, 'change is visible after reopening the popup');
    assert.equal(await master.isChecked(), false, 'master change is visible after reopening the popup');
  } finally {
    await context.close();
  }

  context = await launch(profileDir);
  try {
    const popup = await openPopup(context);
    assert.equal(
      await popup.getByRole('checkbox', { name: 'Instagram Reels' }).isChecked(),
      false,
      'the changed Preference survives a browser restart',
    );
    assert.equal(
      await popup.getByRole('checkbox', { name: 'YouTube Shorts' }).isChecked(),
      true,
      'the other Platform Preference survives a browser restart',
    );
    assert.equal(
      await popup.getByRole('checkbox', { name: 'Hide all Short-form Video' }).isChecked(),
      false,
      'the changed master Preference survives a browser restart',
    );
  } finally {
    await context.close();
    rmSync(profileDir, { recursive: true, force: true });
  }
});
