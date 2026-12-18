export type Preferences = {
  master: boolean;
  platforms: {
    youtube: boolean;
    instagram: boolean;
  };
};

const STORAGE_KEY = 'preferences';
const DEFAULT_PREFERENCES: Preferences = {
  master: true,
  platforms: { youtube: true, instagram: true },
};

export async function loadPreferences(): Promise<Preferences> {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const value = stored[STORAGE_KEY] as Preferences | undefined;
  if (!value) return { master: DEFAULT_PREFERENCES.master, platforms: { ...DEFAULT_PREFERENCES.platforms } };
  return {
    master: value.master ?? DEFAULT_PREFERENCES.master,
    platforms: {
      youtube: value.platforms?.youtube ?? DEFAULT_PREFERENCES.platforms.youtube,
      instagram: value.platforms?.instagram ?? DEFAULT_PREFERENCES.platforms.instagram,
    },
  };
}

export async function savePreferences(preferences: Preferences): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: preferences });
}
