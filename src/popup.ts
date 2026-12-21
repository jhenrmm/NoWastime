import './popup.css';
import { loadPreferences, savePreferences, type Preferences } from './preferences';

const controls = document.querySelector<HTMLDivElement>('#controls')!;
const preferences = await loadPreferences();

controls.innerHTML = `
  <label class="master-card">
    <span class="master-copy">
      <span class="eyebrow">Master control</span>
      <span class="row-title">Hide all Short-form Video</span>
      <span class="row-description">On keeps everything hidden, even when a Platform below is off.</span>
    </span>
    <span class="switch">
      <input
        id="master"
        class="switch-input"
        type="checkbox"
        aria-label="Hide all Short-form Video"
        ${preferences.master ? 'checked' : ''}
      />
      <span class="switch-track" aria-hidden="true"></span>
    </span>
  </label>

  <div class="section-heading">
    <h2>Platforms</h2>
    <span>Stored locally</span>
  </div>

  <div class="platform-list">
    <label class="platform-card">
      <span class="platform-icon youtube" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <rect x="2" y="5" width="20" height="14" rx="5" fill="#ff0033" />
          <path d="M10 9.1v5.8L15 12z" fill="#fff" />
        </svg>
      </span>
      <span class="row-copy">
        <span class="row-title">YouTube Shorts</span>
        <span class="row-description">Shorts in feeds, search and the sidebar.</span>
      </span>
      <span class="switch">
        <input
          id="youtube"
          class="switch-input"
          type="checkbox"
          aria-label="YouTube Shorts"
          ${preferences.platforms.youtube ? 'checked' : ''}
        />
        <span class="switch-track" aria-hidden="true"></span>
      </span>
    </label>

    <label class="platform-card">
      <span class="platform-icon instagram" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="6" stroke="#fff" stroke-width="2" />
          <circle cx="12" cy="12" r="4" stroke="#fff" stroke-width="2" />
          <circle cx="17.1" cy="6.9" r="1.3" fill="#fff" />
        </svg>
      </span>
      <span class="row-copy">
        <span class="row-title">Instagram Reels</span>
        <span class="row-description">Reels in feeds, search and the sidebar.</span>
      </span>
      <span class="switch">
        <input
          id="instagram"
          class="switch-input"
          type="checkbox"
          aria-label="Instagram Reels"
          ${preferences.platforms.instagram ? 'checked' : ''}
        />
        <span class="switch-track" aria-hidden="true"></span>
      </span>
    </label>
  </div>

  <div class="footer">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 10V8a5 5 0 0 1 10 0v2M6 10h12v10H6z"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <span>Local only · No account needed</span>
  </div>
`;

const master = controls.querySelector<HTMLInputElement>('#master')!;
const youtube = controls.querySelector<HTMLInputElement>('#youtube')!;
const instagram = controls.querySelector<HTMLInputElement>('#instagram')!;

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
