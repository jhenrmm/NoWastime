import { loadPreferences } from './preferences';

const REELS_LINK_SELECTOR =
  'a[href^="/reel/"], a[href^="/reels/"]:not([href="/reels/"]):not([href^="/reels/?"])';
const CARD_SELECTOR = 'article, [role="article"]';

function hideEnclosingCard(link: HTMLAnchorElement): void {
  const card = link.closest<HTMLElement>(CARD_SELECTOR) ?? link;
  card.style.display = 'none';
}

function hideReelsCards(root: ParentNode): void {
  for (const link of root.querySelectorAll<HTMLAnchorElement>(REELS_LINK_SELECTOR)) {
    hideEnclosingCard(link);
  }
}

async function start(): Promise<void> {
  if (/^\/(?:reel|reels)\/[^/]+/.test(location.pathname)) return;

  const preferences = await loadPreferences();
  if (!preferences.master || !preferences.platforms.instagram) return;

  hideReelsCards(document);

  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.matches(REELS_LINK_SELECTOR)) hideEnclosingCard(node as HTMLAnchorElement);
        hideReelsCards(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}

void start();
