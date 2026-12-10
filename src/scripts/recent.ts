const RECENT_KEY = 'zeroupload-recent';
const MAX_RECENT = 6;

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

function writeRecent(slugs: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(slugs.slice(0, MAX_RECENT)));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

const currentSlug = document.body.dataset.toolSlug;
if (currentSlug) {
  const next = [currentSlug, ...readRecent().filter((s) => s !== currentSlug)].slice(0, MAX_RECENT);
  writeRecent(next);
}

const recentSection = document.querySelector<HTMLElement>('#recent-tools');
const recentList = document.querySelector<HTMLElement>('#recent-tools-list');
const clearBtn = document.querySelector<HTMLButtonElement>('#recent-tools-clear');

if (recentSection && recentList) {
  const render = () => {
    const slugs = readRecent();
    const links = slugs
      .map((slug) => document.querySelector<HTMLAnchorElement>(`[data-tool-slug="${slug}"]`))
      .filter((el): el is HTMLAnchorElement => Boolean(el));

    if (links.length === 0) {
      recentSection.hidden = true;
      return;
    }

    recentList.innerHTML = '';
    for (const source of links) {
      const a = document.createElement('a');
      a.href = source.href;
      a.className =
        'inline-flex items-center gap-2 rounded-full border border-line bg-raised px-3.5 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-accent';
      a.textContent = source.dataset.toolName ?? source.textContent?.trim() ?? '';
      recentList.appendChild(a);
    }
    recentSection.hidden = false;
  };

  clearBtn?.addEventListener('click', () => {
    writeRecent([]);
    render();
  });

  render();
}

export {};
