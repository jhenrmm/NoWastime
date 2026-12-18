# NoWastime

A Chrome extension that hides the Short-form Video you don't want to see.

## Load it unpacked

```sh
npm install
npm run build
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Choose **Load unpacked** and select the `dist/` directory.
3. Open the extension popup to see your Preferences.

## Checks

```sh
npm run typecheck
npm run install:browser
npm test
```

Tests drive the installed extension in Playwright's Chromium against local fixtures; once the browser is installed, they do not need network access. Run `npm run install:browser` once after cloning.
