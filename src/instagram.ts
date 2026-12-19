import { hideMatchingLinks, observeAddedElements } from './cards';
import { loadPreferences } from './preferences';

const REELS_LINK_SELECTOR = 'a[href^="/reel/"], a[href^="/reels/"]';
const CARD_SELECTOR = 'article, [role="article"]';
const REEL_PATH = /^\/(?:reel|reels)\/[^/]+\/?$/;

function isDirectReelPage(): boolean {
  return REEL_PATH.test(location.pathname);
}

function isReelCardLink(link: HTMLAnchorElement): boolean {
  return REEL_PATH.test(new URL(link.href, location.href).pathname);
}

function hideEnclosingCard(link: HTMLAnchorElement): void {
  const card = link.closest<HTMLElement>(CARD_SELECTOR);
  if (card) {
    card.style.display = 'none';
    return;
  }

  const parent = link.parentElement;
  const shell = parent && !parent.matches('body, main, nav') ? parent : link;
  shell.style.display = 'none';
}

function hideReelLink(link: HTMLAnchorElement): void {
  if (isReelCardLink(link)) hideEnclosingCard(link);
}

function hideReelsCards(root: ParentNode): void {
  if (isDirectReelPage()) return;
  hideMatchingLinks(root, REELS_LINK_SELECTOR, hideReelLink);
}

async function start(): Promise<void> {
  const preferences = await loadPreferences();
  if (!preferences.master || !preferences.platforms.instagram) return;

  hideReelsCards(document);

  observeAddedElements((elements) => {
    if (isDirectReelPage()) return;
    for (const node of elements) {
      if (node.matches(REELS_LINK_SELECTOR)) hideReelLink(node as HTMLAnchorElement);
      hideReelsCards(node);
    }
  });
}

void start();
