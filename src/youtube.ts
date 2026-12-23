import { applyHidingPreference, hideElement, hideMatchingLinks, observeAddedElements } from './cards';
import { redirectToPlatformHome, watchNavigationChanges } from './navigation';
import { loadPreferences, watchPreferences, type Preferences } from './preferences';

const SHORTS_LINK_SELECTOR = 'a[href^="/shorts/"]';
const SHORTS_URL_PATH = /^\/shorts(?:\/[^/]+)?\/?$/;
const SHELF_SELECTORS = ['ytd-reel-shelf-renderer', 'ytd-rich-shelf-renderer', 'grid-shelf-view-model'] as const;
const SHELF_SELECTOR = SHELF_SELECTORS.join(', ');
const CARD_SELECTOR = [
  ...SHELF_SELECTORS,
  'ytd-reel-item-renderer',
  'ytd-video-renderer',
  'ytd-rich-item-renderer',
  'yt-lockup-view-model',
  'ytm-shorts-lockup-view-model-v2',
  'ytm-shorts-lockup-view-model',
  'ytd-shorts-lockup-view-model',
  'ytd-compact-video-renderer',
].join(', ');

let hidingCards = false;

function hideEnclosingCard(link: HTMLAnchorElement): void {
  const shelf = link.closest<HTMLElement>(SHELF_SELECTOR);
  const card = shelf ?? link.closest<HTMLElement>(CARD_SELECTOR) ?? link;
  hideElement(card);
}

function hideShortsSidebar(): void {
  const sections = document.querySelectorAll('ytd-guide-section-renderer');

  for (const section of sections) {
    const items = section.querySelector('#items');
    const secondItem = items?.children[1] as HTMLElement | undefined;
    if (secondItem) hideElement(secondItem);
  }
}

function hideShortsCards(root: ParentNode): void {
  hideMatchingLinks(root, SHORTS_LINK_SELECTOR, hideEnclosingCard);
}

function enforceBlockedUrl(): void {
  if (hidingCards && SHORTS_URL_PATH.test(location.pathname)) redirectToPlatformHome();
}

function applyPreferences(preferences: Preferences): void {
  hidingCards = applyHidingPreference(preferences, 'youtube', () => {
    hideShortsCards(document);
    hideShortsSidebar();
  });
  enforceBlockedUrl();
}

async function start(): Promise<void> {
  applyPreferences(await loadPreferences());
  watchPreferences(applyPreferences);
  watchNavigationChanges(enforceBlockedUrl);

  observeAddedElements((elements) => {
    if (!hidingCards) return;
    for (const node of elements) {
      if (node.matches(SHORTS_LINK_SELECTOR)) hideEnclosingCard(node as HTMLAnchorElement);
      hideShortsCards(node);
    }
    hideShortsSidebar();
  });
}

void start();
