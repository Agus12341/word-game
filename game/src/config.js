// config.js - the numbers that shape a run of VOWEL THIEF: night lengths,
// word clocks, scoring and penalties. Nothing here knows the words themselves.

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export const NIGHTS = [
  { name: 'Night 1', kind: 'words', seconds: 90, wordSeconds: 25 },
  { name: 'Night 2', kind: 'words', seconds: 110, wordSeconds: 30 },
  { name: 'Night 3', kind: 'phrases', seconds: 130, wordSeconds: 40 },
];

export const WRONG_VOWEL_PENALTY_SECONDS = 5;
export const WORD_BASE_POINTS = 100;
export const POINTS_PER_SECOND_LEFT = 2;
export const STREAK_BONUS_AT = 3;
export const STREAK_BONUS_SECONDS = 5;

export const TICK_SECONDS = 0.2;
