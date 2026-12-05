const search = document.querySelector<HTMLInputElement>('#tool-search');
const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-audience-chip]')];
const cards = [...document.querySelectorAll<HTMLElement>('[data-tool]')];
const groups = [...document.querySelectorAll<HTMLElement>('[data-audience-group]')];
const categories = [...document.querySelectorAll<HTMLElement>('[data-category-group]')];
const empty = document.querySelector<HTMLElement>('#directory-empty');
const count = document.querySelector<HTMLElement>('#directory-count');
const queryEcho = document.querySelector<HTMLElement>('#directory-query');

let audience = 'all';

function apply() {
  const query = (search?.value ?? '').trim().toLowerCase();
  let visible = 0;
  for (const card of cards) {
    const haystack = card.dataset.search ?? '';
    const cardAudience = card.dataset.audience ?? '';
    const matchAudience = audience === 'all' || cardAudience === audience;
    const matchQuery = !query || haystack.includes(query);
    const show = matchAudience && matchQuery;
    card.hidden = !show;
    if (show) visible += 1;
  }
  for (const category of categories) {
    category.hidden = !category.querySelector('[data-tool]:not([hidden])');
  }
  for (const group of groups) {
    group.hidden = !group.querySelector('[data-tool]:not([hidden])');
  }
  if (empty) {
    empty.hidden = visible !== 0;
    if (queryEcho) queryEcho.textContent = query;
  }
  if (count) count.textContent = `${visible} tool${visible === 1 ? '' : 's'}`;
  for (const chip of chips) {
    const active = (chip.dataset.audienceChip ?? 'all') === audience;
    chip.setAttribute('aria-pressed', String(active));
  }
}

search?.addEventListener('input', apply);
for (const chip of chips) {
  chip.addEventListener('click', () => {
    audience = chip.dataset.audienceChip ?? 'all';
    apply();
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target as HTMLElement | null;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
  event.preventDefault();
  search?.focus();
});

apply();
