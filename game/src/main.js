// main.js - boot and wiring. Builds the game state, hands the screens to
// render.js, connects input.js to the rules in state.js, starts the clock
// loop, and freezes a fixed frame instead when a ?shot= state is requested.

import { TICK_SECONDS } from './config.js';
import { createGame, startGame, guessVowel, tick } from './state.js';
import { render, updateClocks } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sound } from './sound.js';

const root = document.getElementById('app');
const state = createGame();

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  applyShot(state, shot);
}
render(state, root);

// Exposed so the headless self-test can read the clocks and drive the game.
window.__vowelThief = state;

attachInput(root, {
  onEnter() {
    if (state.screen === 'title' || state.screen === 'end') {
      startGame(state);
      sound.start();
      render(state, root);
    }
  },
  onVowel(v) {
    if (state.screen !== 'play') return;
    const result = guessVowel(state, v);
    if (result === 'correct') sound.correct();
    else if (result === 'completed') sound.completed();
    else if (result === 'wrong') sound.wrong();
    render(state, root);
  },
});

setInterval(() => {
  if (tick(state, TICK_SECONDS)) render(state, root);
  else if (state.screen === 'play') updateClocks(state, root);
}, TICK_SECONDS * 1000);
