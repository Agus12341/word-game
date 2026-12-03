// shots.js - fixed, deterministic states for the screenshots, reached with
// ?shot=start|word|phrase|end. Clocks are frozen and the content is set by
// hand, so every render of a shot shows exactly the same frame.

export function applyShot(state, name) {
  state.frozen = true;
  if (name === 'word') {
    state.screen = 'play';
    state.nightIdx = 0;
    state.wordIdx = 1; // PIRATE, one word already restored
    state.filled = new Set(['I', 'A']);
    state.wrong = new Set();
    state.wordClean = true;
    state.score = 214;
    state.restored = 1;
    state.streak = 1;
    state.bestStreak = 1;
    state.nightLeft = 71;
    state.wordLeft = 19;
    state.feedback = 'A is back where it belongs.';
    state.feedbackKind = 'good';
  } else if (name === 'phrase') {
    state.screen = 'play';
    state.nightIdx = 2;
    state.wordIdx = 1; // PIECE OF CAKE, deep into night 3
    state.filled = new Set(['I', 'E']);
    state.wrong = new Set();
    state.wordClean = true;
    state.score = 1240;
    state.restored = 13;
    state.streak = 4;
    state.bestStreak = 5;
    state.nightLeft = 68;
    state.wordLeft = 24;
    state.feedback = 'Clean streak of 4: +5s on the night clock.';
    state.feedbackKind = 'good';
  } else if (name === 'end') {
    state.screen = 'end';
    state.score = 1860;
    state.restored = 14;
    state.streak = 0;
    state.bestStreak = 6;
    state.solved = false;
  } else {
    state.screen = 'title'; // 'start' and anything unknown: the cover frame
  }
  return state;
}
