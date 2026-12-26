import { SECTIONS_HTML } from './sections.js';
import { MODALS_HTML } from './modals.js';

export function mountAppShell() {
  const root = document.getElementById('app-root');
  if (root) {
    root.innerHTML = SECTIONS_HTML + MODALS_HTML;
  }
}
