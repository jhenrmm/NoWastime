const hiddenElements = new Map<HTMLElement, string>();

export function hideElement(element: HTMLElement): void {
  if (hiddenElements.has(element)) return;
  hiddenElements.set(element, element.style.display);
  element.style.display = 'none';
}

export function revealHiddenElements(): void {
  for (const [element, previousDisplay] of hiddenElements) {
    element.style.display = previousDisplay;
  }
  hiddenElements.clear();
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
  }).observe(document.body, { childList: true, subtree: true });
}
