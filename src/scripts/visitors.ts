// A module so the dynamic import can sit at the top level. That import also
// keeps the built script in its own hashed file instead of an inline tag.
export {};

const banner = document.querySelector<HTMLElement>('#visitor-count');
const url = banner?.dataset.visitorCounter || null;

if (banner && url) {
  const { loadVisitorCount } = await import('../lib/visitors');
  const cache = {
    get(key: string) {
      try {
        return sessionStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key: string, value: string) {
      try {
        sessionStorage.setItem(key, value);
      } catch {
        // Private mode still shows the count for this page.
      }
    },
  };

  void loadVisitorCount({ url, cache }).then((display) => {
    if (!display || !banner.isConnected) return;
    const line = document.createElement('span');
    line.className = 'visitor-banner-line';
    const count = document.createElement('span');
    count.className = 'visitor-banner-count';
    count.textContent = display.count;
    const rest = display.text.slice(display.count.length);
    line.append(count, document.createTextNode(rest.startsWith(' ') ? rest : ` ${rest}`));
    banner.replaceChildren(line);
    document.documentElement.style.setProperty('--visitor-banner-offset', 'var(--visitor-banner-h)');
    banner.dataset.ready = 'true';
  });
}
