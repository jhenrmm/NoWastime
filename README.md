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
npm test
```

Tests drive the installed extension in Chromium against local fixtures; they do not need network access.
