// Hearthbook hand-in program (Node 22, standard library only).
//
// The site itself is the static folder app/ beside this file: plain HTML, CSS
// and ES modules that a browser opens with no build step and no network. This
// program is only the courier. It copies app/ and screenshots/ into the
// output directory and writes dossier.json there with the vendored make.fun
// library, exactly as the scorer rebuilds it, so the bytes handed in are the
// bytes the judge reads. vendor/makefun-frontend.ts stays untouched on
// purpose: the gate compares our dossier against its own rebuild.
//
// Run it the way the grader does, or locally with an output override:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program is deterministic: same repository in, same bytes out.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, restated so a breach fails here with a plain message
// instead of surfacing later as a refused entry.
const CAPS = {
  textBytes: 163840,
  screenshotsMax: 4,
  screenshotMaxBytes: 262144,
  appMaxEntries: 993,
  appMaxBytes: 16777216,
};

interface TreeMeasure {
  entries: number;
  bytes: number;
}

function measureTree(dir: string): TreeMeasure {
  let entries = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const info = statSync(path);
    entries += 1;
    if (info.isDirectory()) {
      const inner = measureTree(path);
      entries += inner.entries;
      bytes += inner.bytes;
    } else {
      bytes += info.size;
    }
  }
  return { entries, bytes };
}

function auditApp(appDir: string): TreeMeasure {
  const measure = measureTree(appDir);
  if (measure.entries > CAPS.appMaxEntries) {
    throw new Error(`app/ holds ${measure.entries} entries, over the ${CAPS.appMaxEntries} cap`);
  }
  if (measure.bytes > CAPS.appMaxBytes) {
    throw new Error(`app/ holds ${measure.bytes} bytes, over the ${CAPS.appMaxBytes} cap`);
  }
  if (!existsSync(join(appDir, 'index.html'))) {
    throw new Error('app/index.html is missing: the site has no front door');
  }
  return measure;
}

function auditScreenshots(shotsDir: string): string[] {
  if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing');
  const names = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (names.length < 3 || names.length > CAPS.screenshotsMax) {
    throw new Error(`screenshots/ holds ${names.length} images; the entry needs 3 or 4`);
  }
  for (const name of names) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > CAPS.screenshotMaxBytes) {
      throw new Error(`screenshots/${name} is ${size} bytes, over the ${CAPS.screenshotMaxBytes} cap`);
    }
  }
  return names;
}

// Start from an empty output directory so a stale file from an earlier run
// can never leak into the hand-in and break the two-runs-identical rule.
// Clear the contents only, never the directory itself: in the grader the
// output directory is a mount point, and removing a mount point fails.
mkdirSync(outputDir, { recursive: true });
for (const name of readdirSync(outputDir)) {
  rmSync(join(outputDir, name), { recursive: true, force: true });
}

const appMeasure = auditApp(join(repoRoot, 'app'));
const shotNames = auditScreenshots(join(repoRoot, 'screenshots'));

cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: CAPS.textBytes,
  screenshots: { max: CAPS.screenshotsMax, max_bytes: CAPS.screenshotMaxBytes },
  app_max_files: CAPS.appMaxEntries,
  app_max_bytes: CAPS.appMaxBytes,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(
  `hearthbook: app ${appMeasure.entries} entries / ${appMeasure.bytes} bytes, ` +
    `${shotNames.length} screenshots, dossier ${dossier.byteLength} bytes -> ${outputDir}`,
);
