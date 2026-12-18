/* LANTERN DUEL hand-in program (Node 22, standard library only).
   Copies game/ and screenshots/ from this repository into the output
   directory and writes dossier.json with the kit's buildDossier.
   Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
   Running it twice produces byte-identical output: the copy is a plain
   recursive file copy in sorted order and the dossier is canonical. */
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

/* Caps for best-card-game-20261218-0000, from the competition kit:
   dossier at most 1.5 MiB, 3-4 screenshots of at most 256 KiB each,
   game tree within the platform file and byte caps. */
const CAPS = {
  text_max_bytes: 1572864,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000
};

function copyTree(name: string): void {
  const from = join(repoDir, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) {
    throw new Error('missing ' + name + '/ in the repository');
  }
  cpSync(from, to, { recursive: true, dereference: false });
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('LANTERN DUEL: game/, screenshots/ and dossier.json written to ' + outputDir);
}

main();
