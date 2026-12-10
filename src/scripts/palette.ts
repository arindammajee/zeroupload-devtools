const dialog = document.querySelector<HTMLDialogElement>('#tool-palette');
const openBtn = document.querySelector<HTMLButtonElement>('#palette-trigger');
const input = document.querySelector<HTMLInputElement>('#palette-search');
const items = [...document.querySelectorAll<HTMLAnchorElement>('[data-palette-item]')];
const empty = document.querySelector<HTMLElement>('#palette-empty');

let activeIndex = 0;

function visibleItems(): HTMLAnchorElement[] {
  return items.filter((item) => !item.hidden);
}

function syncActive() {
  const visible = visibleItems();
  if (visible.length === 0) {
    activeIndex = -1;
  } else {
    activeIndex = Math.max(0, Math.min(activeIndex, visible.length - 1));
  }
  for (const item of items) {
    item.removeAttribute('data-active');
  }
  const current = visible[activeIndex];
  if (current) {
    current.setAttribute('data-active', 'true');
    current.scrollIntoView({ block: 'nearest' });
  }
}

function filter() {
  const query = (input?.value ?? '').trim().toLowerCase();
  let shown = 0;
  for (const item of items) {
    const haystack = item.dataset.search ?? '';
    const match = !query || haystack.includes(query);
    item.hidden = !match;
    if (match) shown += 1;
  }
  if (empty) empty.hidden = shown > 0;
  activeIndex = 0;
  syncActive();
}

function openPalette() {
  if (!dialog || dialog.open) return;
  if (input) input.value = '';
  filter();
  dialog.showModal();
  input?.focus();
}

openBtn?.addEventListener('click', openPalette);

input?.addEventListener('input', filter);

input?.addEventListener('keydown', (event) => {
  const visible = visibleItems();
  if (visible.length === 0) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    activeIndex = (activeIndex + 1) % visible.length;
    syncActive();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    activeIndex = (activeIndex - 1 + visible.length) % visible.length;
    syncActive();
  } else if (event.key === 'Enter') {
    const target = visible[activeIndex];
    if (target) {
      event.preventDefault();
      window.location.href = target.href;
    }
  }
});

document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (dialog?.open) {
      dialog.close();
    } else {
      openPalette();
    }
  }
});

// Fallback for browsers without <dialog closedby="any"> support (e.g. Safari)
if (dialog && !('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (event: PointerEvent) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (event) => {
    pressedOutside = isOutside(event);
  });
  dialog.addEventListener('pointerup', (event) => {
    if (pressedOutside && isOutside(event)) dialog.close();
  });
}

export {};
