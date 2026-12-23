type HistoryMethod = 'pushState' | 'replaceState';

export function watchNavigationChanges(onNavigation: () => void): void {
  const notify = (): void => onNavigation();

  const patch = (method: HistoryMethod): void => {
    const original = history[method].bind(history);

    history[method] = (data: unknown, unused: string, url?: string | URL | null): void => {
      original(data, unused, url);
      notify();
    };
  };

  patch('pushState');
  patch('replaceState');
  window.addEventListener('popstate', notify);
  window.addEventListener('hashchange', notify);
  // YouTube SPA navigation events.
  window.addEventListener('yt-navigate-finish', notify);
  window.addEventListener('yt-page-data-updated', notify);
}

export function redirectToPlatformHome(): void {
  const home = `${location.origin}/`;
  if (location.href === home) return;

  location.replace(home);
}
