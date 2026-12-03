// words.js - the stolen property. Three nights of words and phrases whose
// vowels were taken, each with the one-line hint the detective works from.
// Night 1: six words of 4-6 letters. Night 2: six words of 7-9 letters.
// Night 3: four short phrases. Order is fixed so every run plays the same case.

export const NIGHT_WORDS = [
  [
    { text: 'CANDLE', hint: 'It burns on top of a birthday cake.' },
    { text: 'PIRATE', hint: 'He sails the seas hunting for treasure.' },
    { text: 'GARDEN', hint: 'Where the flowers and tomatoes grow.' },
    { text: 'ROCKET', hint: 'It blasts off and heads for the moon.' },
    { text: 'WINTER', hint: 'The coldest season of the year.' },
    { text: 'BRIDGE', hint: 'It carries you across the river.' },
  ],
  [
    { text: 'LANTERN', hint: 'An old lamp you carry through the dark.' },
    { text: 'OCTOPUS', hint: 'A sea animal with eight arms.' },
    { text: 'TREASURE', hint: 'What pirates bury and hunters dig for.' },
    { text: 'MOUNTAIN', hint: 'Climbers aim for its snowy peak.' },
    { text: 'UMBRELLA', hint: 'It keeps the rain off your head.' },
    { text: 'FIREWORK', hint: 'It bursts into colour in the night sky.' },
  ],
  [
    { text: 'BREAK THE ICE', hint: 'What you do to end an awkward silence.' },
    { text: 'PIECE OF CAKE', hint: 'Far too easy to do.' },
    { text: 'ONCE IN A BLUE MOON', hint: 'It happens very, very rarely.' },
    { text: 'UNDER THE WEATHER', hint: 'How you feel when you are a bit ill.' },
  ],
];

export const TOTAL_WORDS = NIGHT_WORDS.reduce((n, night) => n + night.length, 0);
