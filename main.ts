// Nest Egg — the program that hands the site in (Node 22, standard
// library only). It takes the finished site — the static files under
// app/ and the screenshots under screenshots/ — and lays them out in
// the grader's output directory, then writes the dossier.json that the
// judge reads, built by the kit's vendored library so the dossier is
// exactly the one the scorer rebuilds. Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function copyTree(sourceDir, targetDir) {
  mkdirSync(targetDir, { recursive: true });
  for (const name of readdirSync(sourceDir)) {
    const from = join(sourceDir, name);
    const to = join(targetDir, name);
    if (statSync(from).isDirectory()) copyTree(from, to);
    else copyFileSync(from, to);
  }
}

mkdirSync(outputDir, { recursive: true });

// Start clean so a stale file from an earlier run can never leak in.
for (const name of ['app', 'screenshots']) {
  const target = join(outputDir, name);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}

copyTree(join(repoRoot, 'app'), join(outputDir, 'app'));
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
}

// Keep the library's own caps: at most 4 screenshots, each at most
// 256 KiB, app/ at most 993 entries and 16 MiB, dossier text 160 KiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Wrote ${join(outputDir, 'dossier.json')} (${dossier.length} bytes)`);
