import { hideElement, hideMatchingLinks, observeAddedElements, revealHiddenElements } from './cards';
import { loadPreferences, watchPreferences, type Preferences } from './preferences';

const SHORTS_LINK_SELECTOR = 'a[href^="/shorts/"]';
const CARD_SELECTOR = [
  'ytd-rich-shelf-renderer',
  'ytd-reel-item-renderer',
  'ytd-video-renderer',
  'ytd-shorts-lockup-view-model',
  'ytd-compact-video-renderer',
].join(', ');

let hiding = false;

function hideEnclosingCard(link: HTMLAnchorElement): void {
  const shelf = link.closest<HTMLElement>('ytd-reel-shelf-renderer');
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

function applyPreferences(preferences: Preferences): void {
  hiding = preferences.master && preferences.platforms.youtube;
  if (!hiding) {
    revealHiddenElements();
    return;
  }

  hideShortsCards(document);
  hideShortsSidebar();
}

async function start(): Promise<void> {
  if (/^\/shorts\/[^/]+/.test(location.pathname)) return;

  applyPreferences(await loadPreferences());
  watchPreferences(applyPreferences);

  observeAddedElements((elements) => {
    if (!hiding) return;
    for (const node of elements) {
      if (node.matches(SHORTS_LINK_SELECTOR)) hideEnclosingCard(node as HTMLAnchorElement);
      hideShortsCards(node);
    }
    hideShortsSidebar();
  });
}

void start();
