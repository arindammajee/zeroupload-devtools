const pageSearch = document.querySelector<HTMLInputElement>('#tool-search');
const navSearch = document.querySelector<HTMLInputElement>('#nav-search');
const navForm = document.querySelector<HTMLFormElement>('#nav-search-form');
const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-category-chip]')];
const cards = [...document.querySelectorAll<HTMLElement>('[data-tool]')];
const empty = document.querySelector<HTMLElement>('#directory-empty');
const emptyText = document.querySelector<HTMLElement>('#directory-empty-text');
const count = document.querySelector<HTMLElement>('#directory-count');

let category = 'all';

function shown(element: HTMLElement | null): element is HTMLInputElement {
  return !!element && element.getClientRects().length > 0;
}

function preferredSearch(): HTMLInputElement | null {
  if (shown(pageSearch)) return pageSearch;
  if (shown(navSearch)) return navSearch;
  return pageSearch ?? navSearch;
}

function apply() {
  if (cards.length === 0) return;
  const query = (pageSearch?.value ?? navSearch?.value ?? '').trim().toLowerCase();
  let visible = 0;
  for (const card of cards) {
    const haystack = card.dataset.search ?? '';
    const cardCategory = card.dataset.category ?? '';
    const matchCategory = category === 'all' || cardCategory === category;
    const matchQuery = !query || haystack.includes(query);
    const show = matchCategory && matchQuery;
    card.hidden = !show;
    if (show) visible += 1;
  }
  if (empty) {
    empty.hidden = visible !== 0;
    if (emptyText) {
      emptyText.textContent = query
        ? `No tools match “${query}”. Try a shorter word, such as json, csv, or hash.`
        : 'No tools in this category.';
    }
  }
  if (count) count.textContent = `${visible} tool${visible === 1 ? '' : 's'}`;
  for (const chip of chips) {
    chip.setAttribute('aria-pressed', String((chip.dataset.categoryChip ?? 'all') === category));
  }
}

function publish(value: string) {
  if (pageSearch && pageSearch.value !== value) pageSearch.value = value;
  if (navSearch && navSearch.value !== value) navSearch.value = value;
  apply();
}

pageSearch?.addEventListener('input', () => publish(pageSearch.value));
navSearch?.addEventListener('input', () => publish(navSearch.value));

navForm?.addEventListener('submit', (event) => {
  if (!shown(pageSearch)) return;
  event.preventDefault();
  publish(navSearch?.value ?? '');
  pageSearch?.focus();
});

for (const chip of chips) {
  chip.addEventListener('click', () => {
    category = chip.dataset.categoryChip ?? 'all';
    apply();
  });
}

const params = new URLSearchParams(location.search);
const initialQuery = params.get('q');
if (initialQuery) publish(initialQuery);
const initialCategory = params.get('category');
if (initialCategory && chips.some((chip) => chip.dataset.categoryChip === initialCategory)) {
  category = initialCategory;
}
apply();

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const metaK = (event.metaKey || event.ctrlKey) && !event.altKey && key === 'k';
  const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
  if (!metaK && !slash) return;
  // The tool palette owns Cmd/Ctrl+K. Slash still focuses the directory search.
  if (metaK && document.querySelector('#tool-palette')) return;
  const target = event.target as HTMLElement | null;
  const inField =
    !!target &&
    (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
  if (slash && inField) return;
  const field = preferredSearch();
  if (!field) return;
  event.preventDefault();
  field.focus();
  field.select();
});
