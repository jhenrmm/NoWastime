import { hideMatchingLinks, observeAddedElements } from './cards';
import { loadPreferences } from './preferences';

const REELS_LINK_SELECTOR = 'a[href^="/reel/"], a[href^="/reels/"]';
const CARD_SELECTOR = 'article, [role="article"]';
const PRIMARY_CONTENT_LINK_SELECTOR = `${REELS_LINK_SELECTOR}, a[href^="/p/"]`;
const REEL_PATH = /^\/(?:reel|reels)\/[^/]+\/?$/;
const NAV_LABEL_SELECTOR = 'nav span[aria-describedby], [role="navigation"] span[aria-describedby]';
// Instagram's sidebar Reels label is the third described-by span.
const REELS_NAV_LABEL_INDEX = 2;
const REELS_NAV_PATH = /^\/reels?\/?$/;

function pathnameOf(link: HTMLAnchorElement): string {
  return new URL(link.href, location.href).pathname;
}

function isDirectReelPage(): boolean {
  return REEL_PATH.test(location.pathname);
}

function isReelCardLink(link: HTMLAnchorElement): boolean {
  return REEL_PATH.test(pathnameOf(link));
}

function isReelCard(link: HTMLAnchorElement): boolean {
  const card = link.closest<HTMLElement>(CARD_SELECTOR) ?? link.parentElement;
  if (!card) return true;

  const primaryLink = card.querySelector<HTMLAnchorElement>(PRIMARY_CONTENT_LINK_SELECTOR);
  return !primaryLink || isReelCardLink(primaryLink);
}

function isReelsNavLabel(label: HTMLElement): boolean {
  const navItem = label.closest<HTMLAnchorElement>('a[href]');
  return !!navItem && REELS_NAV_PATH.test(pathnameOf(navItem));
}

function hideSidebarReels(): void {
  const label = document.querySelectorAll<HTMLElement>(NAV_LABEL_SELECTOR)[REELS_NAV_LABEL_INDEX];
  if (!label || !isReelsNavLabel(label)) return;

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
