import { themeStorageKey } from '../config/site';
import { themeColorDark, themeColorLight } from '../config/theme';

const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>('#theme-toggle');
const media = window.matchMedia('(prefers-color-scheme: dark)');

function systemTheme(): 'light' | 'dark' {
  return media.matches ? 'dark' : 'light';
}

function appliedTheme(): 'light' | 'dark' {
  const stored = localStorage.getItem(themeStorageKey);
  if (stored === 'light' || stored === 'dark') return stored;
  return systemTheme();
}

function paint(theme: 'light' | 'dark') {
  root.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', theme === 'dark' ? themeColorDark : themeColorLight);
  button?.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}

paint(appliedTheme());

button?.addEventListener('click', () => {
  const next = appliedTheme() === 'dark' ? 'light' : 'dark';
  localStorage.setItem(themeStorageKey, next);
  paint(next);
});

media.addEventListener('change', () => {
  const stored = localStorage.getItem(themeStorageKey);
  if (stored !== 'light' && stored !== 'dark') paint(systemTheme());
});
