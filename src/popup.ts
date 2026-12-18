import { loadPreferences, savePreferences, type Preferences } from './preferences';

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
