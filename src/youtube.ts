import { loadPreferences } from './preferences';

const SHORTS_LINK_SELECTOR = 'a[href^="/shorts/"]';
const CARD_SELECTOR = [
  'ytd-reel-item-renderer',
  'ytd-video-renderer',
  'ytd-shorts-lockup-view-model',
  'ytd-compact-video-renderer',
].join(', ');

function hideCard(link: HTMLAnchorElement): void {
  const shelf = link.closest<HTMLElement>('ytd-reel-shelf-renderer');
  const card = shelf ?? link.closest<HTMLElement>(CARD_SELECTOR) ?? link;
  card.style.display = 'none';
}

function hideShortsCards(root: ParentNode): void {
  for (const link of root.querySelectorAll<HTMLAnchorElement>(SHORTS_LINK_SELECTOR)) {
    hideCard(link);
  }
}

async function start(): Promise<void> {
  if (location.pathname.startsWith('/shorts/')) return;

  const preferences = await loadPreferences();
  if (!preferences.master || !preferences.platforms.youtube) return;

  hideShortsCards(document);

  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.matches(SHORTS_LINK_SELECTOR)) hideCard(node as HTMLAnchorElement);
        hideShortsCards(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}

void start();
