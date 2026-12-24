import type { Preferences } from './preferences';

const hiddenElements = new Map<HTMLElement, string>();

export function hideElement(element: HTMLElement): void {
  if (!hiddenElements.has(element)) hiddenElements.set(element, element.style.display);
  if (element.style.display !== 'none') element.style.display = 'none';
}

export function revealHiddenElements(): void {
  for (const [element, previousDisplay] of hiddenElements) {
    element.style.display = previousDisplay;
  }
  hiddenElements.clear();
}

export function applyHidingPreference(
  preferences: Preferences,
  platform: keyof Preferences['platforms'],
  hideVisibleCards: () => void,
): boolean {
  if (!preferences.master && !preferences.platforms[platform]) {
    revealHiddenElements();
    return false;
  }

  hideVisibleCards();
  return true;
}

export function hideMatchingLinks(
  root: ParentNode,
  linkSelector: string,
  hideLink: (link: HTMLAnchorElement) => void,
): void {
  for (const link of root.querySelectorAll<HTMLAnchorElement>(linkSelector)) {
    hideLink(link);
  }
}

export function observeAddedElements(onAddedElements: (elements: HTMLElement[]) => void): void {
  new MutationObserver((records) => {
    const elements: HTMLElement[] = [];
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLElement) elements.push(node);
      }
    }
    onAddedElements(elements);
  }).observe(document.documentElement, { childList: true, subtree: true });
}
