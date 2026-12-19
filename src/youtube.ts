import { loadPreferences } from './preferences';

const SHORTS_LINK_SELECTOR = 'a[href^="/shorts/"]';
const CARD_SELECTOR = [
  'ytd-rich-shelf-renderer',
  'ytd-reel-item-renderer',
  'ytd-video-renderer',
  'ytd-shorts-lockup-view-model',
  'ytd-compact-video-renderer',
].join(', ');

function hideEnclosingCard(link: HTMLAnchorElement): void {
  const shelf = link.closest<HTMLElement>('ytd-reel-shelf-renderer');
  const card = shelf ?? link.closest<HTMLElement>(CARD_SELECTOR) ?? link;
  card.style.display = 'none';
}

function hideShortsSidebar(): void {
  const sections = document.querySelectorAll('ytd-guide-section-renderer');

  for (const section of sections) {
    const items = section.querySelector('#items');

    if (!items) continue;

    const secondItem = items.children[1] as HTMLElement | undefined;

    if (secondItem) {
      secondItem.style.display = 'none';
    }
  }
}

function hideShortsCards(root: ParentNode): void {
  for (const link of root.querySelectorAll<HTMLAnchorElement>(SHORTS_LINK_SELECTOR)) {
    hideEnclosingCard(link);
  }
}

async function start(): Promise<void> {
  if (/^\/shorts\/[^/]+/.test(location.pathname)) return;

  const preferences = await loadPreferences();
  if (!preferences.master || !preferences.platforms.youtube) return;

  hideShortsCards(document);
  hideShortsSidebar();

  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.matches(SHORTS_LINK_SELECTOR)) hideEnclosingCard(node as HTMLAnchorElement);
        hideShortsCards(node);
      }
    }
    hideShortsSidebar();
  }).observe(document.body, { childList: true, subtree: true });
}

void start();
