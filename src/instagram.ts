import { hideMatchingLinks, observeAddedElements } from './cards';
import { loadPreferences } from './preferences';

const REELS_LINK_SELECTOR = 'a[href^="/reel/"], a[href^="/reels/"]';
const CARD_SELECTOR = 'article, [role="article"]';
const REEL_PATH = /^\/(?:reel|reels)\/[^/]+\/?$/;
const NON_REEL_CONTENT_PATH = /^\/(?:p|tv)\/[^/]+/;
const SIDEBAR_LABEL_SELECTOR = 'nav span[aria-describedby], [role="navigation"] span[aria-describedby]';

function isDirectReelPage(): boolean {
  return REEL_PATH.test(location.pathname);
}

function isReelCardLink(link: HTMLAnchorElement): boolean {
  return REEL_PATH.test(new URL(link.href, location.href).pathname);
}

function isReelCard(link: HTMLAnchorElement): boolean {
  const card = link.closest<HTMLElement>(CARD_SELECTOR) ?? link.parentElement;
  if (!card) return true;

  return ![...card.querySelectorAll<HTMLAnchorElement>('a[href]')].some((candidate) => {
    const path = new URL(candidate.href, location.href).pathname;
    return NON_REEL_CONTENT_PATH.test(path);
  });
}

function hideSidebarReels(): void {
  const label = document.querySelectorAll<HTMLElement>(SIDEBAR_LABEL_SELECTOR)[2];
  if (!label) return;

  const item = label.closest<HTMLElement>('a, li') ?? label.parentElement ?? label;
  item.style.display = 'none';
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
  if (isReelCardLink(link) && isReelCard(link)) hideEnclosingCard(link);
}

function hideReelsCards(root: ParentNode): void {
  if (isDirectReelPage()) return;
  hideMatchingLinks(root, REELS_LINK_SELECTOR, hideReelLink);
}

async function start(): Promise<void> {
  const preferences = await loadPreferences();
  if (!preferences.master || !preferences.platforms.instagram) return;

  hideSidebarReels();
  hideReelsCards(document);

  observeAddedElements((elements) => {
    hideSidebarReels();
    if (isDirectReelPage()) return;
    for (const node of elements) {
      if (node.matches(REELS_LINK_SELECTOR)) hideReelLink(node as HTMLAnchorElement);
      hideReelsCards(node);
    }
  });
}

void start();
