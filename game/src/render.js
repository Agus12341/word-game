// render.js - draws the three screens of VOWEL THIEF into #app: the title
// with its how-to-play panel, the play screen (HUD, hint, letter tiles,
// vowel buttons, feedback line) and the end screen. Pure DOM, no assets.

import { NIGHTS, VOWELS, WRONG_VOWEL_PENALTY_SECONDS, STREAK_BONUS_AT } from './config.js';
import { TOTAL_WORDS } from './words.js';
import { currentEntry, displayChars, nightWordCount } from './state.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const clock = (s) => {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

function tilesHtml(state) {
  const chars = displayChars(state);
  const entry = currentEntry(state);
  let html = '<div class="tiles" id="tiles">';
  let word = '';
  const flush = () => {
    if (word) html += `<span class="word-group">${word}</span>`;
    word = '';
  };
  [...entry.text].forEach((ch, i) => {
    if (ch === ' ') {
      flush();
      return;
    }
    const shown = chars[i];
    const isSlot = VOWELS.includes(ch);
    const filled = isSlot && shown === ch;
    const cls = filled ? 'tile filled' : isSlot ? 'tile slot' : 'tile consonant';
    word += `<span class="${cls}" data-filled="${filled ? '1' : '0'}">${filled || !isSlot ? esc(shown) : '&nbsp;'}</span>`;
  });
  flush();
  return html + '</div>';
}

function hudHtml(state) {
  return `<div class="hud">
    <span class="hud-item" id="hud-night">${NIGHTS[state.nightIdx].name} of ${NIGHTS.length}</span>
    <span class="hud-item" id="hud-progress">Word ${state.wordIdx + 1} of ${nightWordCount(state)}</span>
    <span class="hud-item">Night clock <b id="night-clock">${clock(state.nightLeft)}</b></span>
    <span class="hud-item">Word clock <b id="word-clock">${clock(state.wordLeft)}</b></span>
    <span class="hud-item">Score <b id="hud-score">${state.score}</b></span>
    <span class="hud-item">Streak <b id="hud-streak">${state.streak}</b></span>
  </div>`;
}

function vowelButtonsHtml(state) {
  return `<div class="vowels">${VOWELS.map((v) => {
    const cls = state.filled.has(v) ? 'vowel-btn got' : state.wrong.has(v) ? 'vowel-btn missed' : 'vowel-btn';
    const dis = state.filled.has(v) || state.wrong.has(v) ? ' disabled' : '';
    return `<button type="button" class="${cls}" data-vowel="${v}"${dis}>${v}</button>`;
  }).join('')}</div>`;
}

function titleHtml(state) {
  return `<main class="screen title-screen">
    <p class="kicker">A word game in three nights</p>
    <h1 class="logo">VOWEL<br>THIEF</h1>
    <p class="twist">A thief has stolen every vowel. Only you can give them back.</p>
    <div class="demo">
      <p class="demo-label">Stolen tonight - can you read it?</p>
      ${tilesHtml(state)}
      <p class="hint">Hint: ${esc(currentEntry(state).hint)}</p>
    </div>
    <section class="howto">
      <h2>How to play</h2>
      <p><b>The twist:</b> every word and phrase below has had its vowels stolen.
      The consonants stay. You type vowels only - <b>A E I O U</b>.</p>
      <p><b>Rules:</b> a vowel that belongs fills every slot where it sits.
      A wrong vowel costs ${WRONG_VOWEL_PENALTY_SECONDS} seconds. Finish a word to bank
      100 points plus 2 per second left on its clock. Clean words build a streak -
      at ${STREAK_BONUS_AT} in a row you bank +5 seconds on the night clock.</p>
      <p><b>Controls:</b> press the A E I O U keys, or click the vowel buttons.
      Enter starts the hunt and starts it again at the end.</p>
      <p class="systems-line">3 nights - 16 stolen words and phrases - every keystroke judged</p>
    </section>
    <button type="button" class="big-btn" id="start-btn">Start the hunt (Enter)</button>
  </main>`;
}

function playHtml(state) {
  const entry = currentEntry(state);
  const shake = state.lastWrong ? ' shake' : '';
  return `<main class="screen play-screen">
    <header class="play-head">
      <span class="mini-logo">VOWEL THIEF</span>
      <span class="case-line">Case file: ${state.restored} of ${TOTAL_WORDS} restored</span>
    </header>
    ${hudHtml(state)}
    <p class="night-kind">${NIGHTS[state.nightIdx].kind === 'phrases' ? 'Phrase round - spaces are free' : 'Restore the stolen vowels'}</p>
    <div class="board${shake}">
      ${tilesHtml(state)}
    </div>
    <p class="hint">Hint: ${esc(entry.hint)}</p>
    <p class="feedback ${state.feedbackKind}" id="feedback" aria-live="polite">${esc(state.feedback)}</p>
    ${vowelButtonsHtml(state)}
    <p class="keys-line">Keys A E I O U work too - a wrong vowel costs ${WRONG_VOWEL_PENALTY_SECONDS} seconds</p>
  </main>`;
}

function endHtml(state) {
  const headline = state.solved ? 'CASE CLOSED' : 'THE TRAIL GOES COLD';
  const line = state.solved
    ? 'Every vowel is back where it belongs. The city can read again.'
    : 'Three nights are up. Some words are still missing their vowels.';
  return `<main class="screen end-screen">
    <p class="kicker">VOWEL THIEF</p>
    <h1 class="end-title">${headline}</h1>
    <p class="twist">${line}</p>
    <div class="stats">
      <div class="stat"><span class="stat-num" id="end-score">${state.score}</span><span class="stat-label">final score</span></div>
      <div class="stat"><span class="stat-num" id="end-restored">${state.restored} / ${TOTAL_WORDS}</span><span class="stat-label">words restored</span></div>
      <div class="stat"><span class="stat-num" id="end-streak">${state.bestStreak}</span><span class="stat-label">best streak</span></div>
    </div>
    <button type="button" class="big-btn" id="again-btn">Play again (Enter)</button>
  </main>`;
}

export function render(state, root) {
  root.innerHTML =
    state.screen === 'title' ? titleHtml(state) : state.screen === 'end' ? endHtml(state) : playHtml(state);
}

// Cheap per-tick refresh: only the two clocks change while a word is open.
export function updateClocks(state, root) {
  const night = root.querySelector('#night-clock');
  const word = root.querySelector('#word-clock');
  if (night) night.textContent = clock(state.nightLeft);
  if (word) word.textContent = clock(state.wordLeft);
}
