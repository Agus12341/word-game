// input.js - every way in: the A E I O U keys, the on-screen vowel buttons,
// and Enter (plus clicks on the start / play-again buttons) to move between
// screens. It only reports what the player did; main.js decides what it means.

import { VOWELS } from './config.js';

export function attachInput(root, handlers) {
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    if (ev.key === 'Enter') {
      ev.preventDefault();
      handlers.onEnter();
      return;
    }
    const v = ev.key.toUpperCase();
    if (v.length === 1 && VOWELS.includes(v)) handlers.onVowel(v);
  });

  root.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    if (btn.dataset.vowel) {
      handlers.onVowel(btn.dataset.vowel);
    } else if (btn.id === 'start-btn' || btn.id === 'again-btn') {
      handlers.onEnter();
    }
  });
}
