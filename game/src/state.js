// state.js - the rules of VOWEL THIEF and the state they run on.
// A word shows its consonants; its vowel slots start stolen (blank). Guessing
// a vowel that belongs fills every slot where it sits. A wrong vowel costs
// seconds on both clocks. A word finished with no wrong guess grows the
// streak; a streak of 3 or more banks bonus seconds on the night clock.

import {
  NIGHTS,
  VOWELS,
  WRONG_VOWEL_PENALTY_SECONDS,
  WORD_BASE_POINTS,
  POINTS_PER_SECOND_LEFT,
  STREAK_BONUS_AT,
  STREAK_BONUS_SECONDS,
} from './config.js';
import { NIGHT_WORDS, TOTAL_WORDS } from './words.js';

const isVowel = (ch) => VOWELS.includes(ch);

export function createGame() {
  return {
    screen: 'title', // 'title' | 'play' | 'end'
    nightIdx: 0,
    wordIdx: 0,
    filled: new Set(), // vowels correctly restored in the current word
    wrong: new Set(), // vowels wrongly guessed in the current word
    wordClean: true, // no wrong vowel yet on the current word
    score: 0,
    restored: 0,
    streak: 0,
    bestStreak: 0,
    nightLeft: 0,
    wordLeft: 0,
    feedback: '',
    feedbackKind: '', // 'good' | 'bad' | 'info'
    lastWrong: '', // vowel that just missed, for the shake/flash
    frozen: false, // screenshot mode: clocks do not run
    solved: false,
  };
}

export function currentEntry(state) {
  return NIGHT_WORDS[state.nightIdx][state.wordIdx];
}

export function nightWordCount(state) {
  return NIGHT_WORDS[state.nightIdx].length;
}

// The word as the player sees it: consonants and spaces in place, a vowel
// shown only once it has been restored, otherwise a blank slot.
export function displayChars(state) {
  const entry = currentEntry(state);
  return [...entry.text].map((ch) => {
    if (ch === ' ') return ' ';
    if (isVowel(ch)) return state.filled.has(ch) ? ch : '';
    return ch;
  });
}

export function startGame(state) {
  Object.assign(state, createGame());
  state.screen = 'play';
  beginNight(state, 0);
  state.feedback = 'The thief took every vowel. Type A E I O U to give them back.';
  state.feedbackKind = 'info';
}

function beginNight(state, idx) {
  state.nightIdx = idx;
  state.wordIdx = 0;
  state.nightLeft = NIGHTS[idx].seconds;
  beginWord(state);
}

function beginWord(state) {
  state.filled = new Set();
  state.wrong = new Set();
  state.wordClean = true;
  state.wordLeft = NIGHTS[state.nightIdx].wordSeconds;
  state.lastWrong = '';
}

function finishWord(state) {
  const banked = WORD_BASE_POINTS + POINTS_PER_SECOND_LEFT * Math.ceil(state.wordLeft);
  state.score += banked;
  state.restored += 1;
  let note = `Restored for ${banked} points.`;
  if (state.wordClean) {
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    if (state.streak >= STREAK_BONUS_AT) {
      state.nightLeft += STREAK_BONUS_SECONDS;
      note += ` Clean streak of ${state.streak}: +${STREAK_BONUS_SECONDS}s on the night clock.`;
    } else {
      note += ' Clean word - streak grows.';
    }
  }
  state.feedback = note;
  state.feedbackKind = 'good';
  advance(state);
}

function loseWord(state, why) {
  state.streak = 0;
  state.feedback = why;
  state.feedbackKind = 'bad';
  advance(state);
}

function advance(state) {
  if (state.wordIdx + 1 < nightWordCount(state)) {
    state.wordIdx += 1;
    beginWord(state);
  } else if (state.nightIdx + 1 < NIGHTS.length) {
    beginNight(state, state.nightIdx + 1);
  } else {
    endGame(state);
  }
}

function endGame(state) {
  state.screen = 'end';
  state.solved = state.restored === TOTAL_WORDS;
}

export function guessVowel(state, vowel) {
  if (state.screen !== 'play') return 'ignored';
  const v = String(vowel).toUpperCase();
  if (!isVowel(v)) return 'ignored';
  if (state.filled.has(v) || state.wrong.has(v)) {
    state.feedback = `${v} was already tried on this word.`;
    state.feedbackKind = 'info';
    state.lastWrong = '';
    return 'repeat';
  }
  const entry = currentEntry(state);
  if (entry.text.includes(v)) {
    state.filled.add(v);
    state.lastWrong = '';
    const done = [...entry.text].every((ch) => !isVowel(ch) || state.filled.has(ch));
    if (done) {
      finishWord(state);
      return 'completed';
    }
    state.feedback = `${v} is back where it belongs.`;
    state.feedbackKind = 'good';
    return 'correct';
  }
  state.wrong.add(v);
  state.wordClean = false;
  state.streak = 0;
  state.lastWrong = v;
  state.nightLeft = Math.max(0, state.nightLeft - WRONG_VOWEL_PENALTY_SECONDS);
  state.wordLeft = Math.max(0, state.wordLeft - WRONG_VOWEL_PENALTY_SECONDS);
  state.feedback = `No ${v} in this one - ${WRONG_VOWEL_PENALTY_SECONDS} seconds gone.`;
  state.feedbackKind = 'bad';
  if (state.wordLeft <= 0) loseWord(state, `Out of time - the word stays stolen. It was ${entry.text}.`);
  else if (state.nightLeft <= 0) endNight(state);
  return 'wrong';
}

function endNight(state) {
  if (state.nightIdx + 1 < NIGHTS.length) {
    beginNight(state, state.nightIdx + 1);
    state.feedback = 'The night clock ran out - the thief moves on to the next night.';
    state.feedbackKind = 'bad';
  } else {
    endGame(state);
  }
}

// Advance both clocks by dt seconds. Returns true when anything visible
// changed beyond the clock digits (a word or night ended, the game ended).
export function tick(state, dt) {
  if (state.screen !== 'play' || state.frozen) return false;
  state.nightLeft -= dt;
  state.wordLeft -= dt;
  if (state.wordLeft <= 0 && state.nightLeft > 0) {
    const entry = currentEntry(state);
    loseWord(state, `Out of time - the word stays stolen. It was ${entry.text}.`);
    return true;
  }
  if (state.nightLeft <= 0) {
    endNight(state);
    return true;
  }
  return false;
}
