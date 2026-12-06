// main.ts — the entrypoint the grader runs (Node 22, standard library only).
// It finds the repository by its own location (never by the working
// directory, which is /), copies game/ and screenshots/ into the output
// directory, and writes output/dossier.json with buildDossier from
// vendor/makefun-game.ts. It does nothing else, and finishes in well under
// a second.
// The Last Light of Greyhook — original work, written in this session.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
for (const name of ['game', 'screenshots']) {
  const src = join(repoRoot, name);
  const dst = join(outputDir, name);
  if (!existsSync(src)) throw new Error(`missing ${name}/ in repository`);
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
}

const dossier = await buildDossier(outputDir, { text_max_bytes: 163840 });
writeFileSync(join(outputDir, 'dossier.json'), dossier);
