// VOWEL THIEF - make.fun hand-in.
//
// Copies game/ and screenshots/ from beside this file into the folder named
// by the MAKEFUN_OUTPUT_DIR environment variable (default /output), then
// builds the entry dossier from that copy and writes it as dossier.json
// in the same folder. Runs under node 24 with type stripping, no build step.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const entryDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });
  cpSync(join(entryDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`VOWEL THIEF handed in: dossier.json (${dossier.length} bytes) written to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`VOWEL THIEF hand-in refused: ${err.message}`);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
}
