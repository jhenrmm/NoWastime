export {};

type Preferences = {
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

async function loadPreferences(): Promise<Preferences> {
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

async function savePreferences(preferences: Preferences): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: preferences });
}

const controls = document.querySelector<HTMLDivElement>('#controls')!;

function addToggle(id: string, label: string, checked: boolean): HTMLInputElement {
  const wrapper = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.id = id;
  input.checked = checked;
  wrapper.append(input, document.createTextNode(` ${label}`));
  controls.append(wrapper);
  return input;
}

const preferences = await loadPreferences();
const master = addToggle('master', 'Hide all Short-form Video', preferences.master);
const youtube = addToggle('youtube', 'YouTube Shorts', preferences.platforms.youtube);
const instagram = addToggle('instagram', 'Instagram Reels', preferences.platforms.instagram);

async function updatePreference(change: (current: Preferences) => void): Promise<void> {
  const current = await loadPreferences();
  change(current);
  await savePreferences(current);
}

master.addEventListener('change', async () => {
  await updatePreference((current) => {
    current.master = master.checked;
  });
});

youtube.addEventListener('change', async () => {
  await updatePreference((current) => {
    current.platforms.youtube = youtube.checked;
  });
});

instagram.addEventListener('change', async () => {
  await updatePreference((current) => {
    current.platforms.instagram = instagram.checked;
  });
});
