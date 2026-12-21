type HistoryMethod = 'pushState' | 'replaceState';

export function watchNavigationChanges(onNavigation: () => void): void {
  const patch = (method: HistoryMethod): void => {
    const original = history[method].bind(history);

    history[method] = (data: unknown, unused: string, url?: string | URL | null): void => {
      original(data, unused, url);
      onNavigation();
    };
  };

  patch('pushState');
  patch('replaceState');
  window.addEventListener('popstate', onNavigation);
}

export function redirectToPlatformHome(): void {
  const home = `${location.origin}/`;
  if (location.href === home) return;

  location.replace(home);
}
