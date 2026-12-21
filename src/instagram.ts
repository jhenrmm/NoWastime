import { hideElement, hideMatchingLinks, observeAddedElements, revealHiddenElements } from './cards';
import { loadPreferences, watchPreferences, type Preferences } from './preferences';

const REELS_LINK_SELECTOR = 'a[href^="/reel/"], a[href^="/reels/"]';
const CARD_SELECTOR = 'article, [role="article"]';
const REEL_PATH = /^\/(?:reel|reels)\/([^/]+)\/?$/;
const POST_PATH = /^\/p\/([^/]+)\/?$/;
const NAV_LABEL_SELECTOR = 'span[aria-describedby]';
// Instagram's sidebar Reels label is the third described-by span.
const REELS_NAV_LABEL_INDEX = 2;
const REELS_NAV_PATH = /^\/reels?\/?$/;

let hiding = false;

function pathnameOf(link: HTMLAnchorElement): string {
  return new URL(link.href, location.href).pathname;
}

function isDirectReelPage(): boolean {
  return REEL_PATH.test(location.pathname);
}

function isReelCardLink(link: HTMLAnchorElement): boolean {
  return REEL_PATH.test(pathnameOf(link));
}

function mediaId(path: string, pattern: RegExp): string | null {
  return pattern.exec(path)?.[1] ?? null;
}

function isReelCard(link: HTMLAnchorElement): boolean {
  const card = link.closest<HTMLElement>(CARD_SELECTOR) ?? link.parentElement;
  if (!card) return true;

  const postIds = new Set(
    [...card.querySelectorAll<HTMLAnchorElement>('a[href^="/p/"]')]
      .map((candidate) => mediaId(pathnameOf(candidate), POST_PATH))
      .filter((id): id is string => !!id),
  );

  return [...card.querySelectorAll<HTMLAnchorElement>(REELS_LINK_SELECTOR)]
    .filter(isReelCardLink)
    .some((reelLink) => {
      const id = mediaId(pathnameOf(reelLink), REEL_PATH);
      return reelLink.querySelector('video') !== null || (!!id && postIds.has(id));
    });
}

function reelsNavItem(label: HTMLElement): HTMLAnchorElement | null {
  const navItem = label.querySelector<HTMLAnchorElement>('a[href]');
  if (!navItem || !REELS_NAV_PATH.test(pathnameOf(navItem))) return null;

  return label.querySelector('svg[aria-label="Reels"]') ? navItem : null;
}

function hideSidebarReels(): void {
  const label = document.querySelectorAll<HTMLElement>(NAV_LABEL_SELECTOR)[REELS_NAV_LABEL_INDEX];
  if (!label || !reelsNavItem(label)) return;

  hideElement(label);
}

function hideEnclosingCard(link: HTMLAnchorElement): void {
  const card = link.closest<HTMLElement>(CARD_SELECTOR);
  if (card) {
    hideElement(card);
    return;
  }

  const parent = link.parentElement;
  const shell = parent && !parent.matches('body, main, nav') ? parent : link;
  hideElement(shell);
}

function hideReelLink(link: HTMLAnchorElement): void {
  if (isReelCardLink(link) && isReelCard(link)) hideEnclosingCard(link);
}

function hideReelsCards(root: ParentNode): void {
  if (isDirectReelPage()) return;
  hideMatchingLinks(root, REELS_LINK_SELECTOR, hideReelLink);
}

function applyPreferences(preferences: Preferences): void {
  hiding = preferences.master && preferences.platforms.instagram;
  if (!hiding) {
    revealHiddenElements();
    return;
  }

  hideSidebarReels();
  hideReelsCards(document);
}

async function start(): Promise<void> {
  applyPreferences(await loadPreferences());
  watchPreferences(applyPreferences);

  observeAddedElements((elements) => {
    if (!hiding) return;
    hideSidebarReels();
    if (isDirectReelPage()) return;
    for (const node of elements) {
      if (node.matches(REELS_LINK_SELECTOR)) hideReelLink(node as HTMLAnchorElement);
      hideReelsCards(node);
    }
  });
}

void start();
