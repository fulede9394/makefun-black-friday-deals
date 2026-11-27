// DealSleuth hand-in program (Node 22, standard library only).
//
// It assembles the entry in /output: the static site under app/ and the
// screenshots under screenshots/, plus /output/dossier.json, the summary
// the judge reads, written by the vendored make.fun library. The program
// then rebuilds the dossier from the assembled output and refuses to
// finish unless the two agree byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cp, lstat, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const ENTRY_CONFIG = Object.freeze({
  dossierCaps: Object.freeze({
    text_max_bytes: 163840,
    screenshots: Object.freeze({ max: 4, max_bytes: 262144 }),
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
  maxShotBytes: 262144,
  minShotShortSide: 360,
  maxShotLongSide: 1280,
});

function resolveRepoRoot() {
  return dirname(fileURLToPath(import.meta.url));
}

function resolveOutDir() {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function fingerprint(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function auditShots(shotDir) {
  const names = (await readdir(shotDir)).filter((n) => !n.startsWith(".")).sort();
  if (names.length < 3 || names.length > 4) {
    throw new Error(`auditShots: expected 3-4 screenshots, found ${names.length}`);
  }
  for (const name of names) {
    if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith("-")) {
      throw new Error(`auditShots: bad screenshot name ${name}`);
    }
    const info = await lstat(join(shotDir, name));
    if (!info.isFile() || info.size > ENTRY_CONFIG.maxShotBytes) {
      throw new Error(`auditShots: ${name} is not a regular file under the size cap`);
    }
  }
  return names;
}

async function checkAppTree(appDir) {
  const index = await lstat(join(appDir, "index.html"));
  if (!index.isFile() || index.size > 1024 * 1024) {
    throw new Error("checkAppTree: app/index.html is missing or over 1 MiB");
  }
}

async function assembleEntry() {
  const repoRoot = resolveRepoRoot();
  const outDir = resolveOutDir();
  const appDir = join(repoRoot, "app");
  const shotDir = join(repoRoot, "screenshots");
  await checkAppTree(appDir);
  const shots = await auditShots(shotDir);
  await mkdir(outDir, { recursive: true });
  await cp(appDir, join(outDir, "app"), { recursive: true });
  await mkdir(join(outDir, "screenshots"), { recursive: true });
  await cp(shotDir, join(outDir, "screenshots"), { recursive: true });
  const dossierPath = join(outDir, "dossier.json");
  const firstPass = buildDossier(outDir, ENTRY_CONFIG.dossierCaps);
  await writeFile(dossierPath, firstPass);
  const onDisk = await readFile(dossierPath);
  const secondPass = buildDossier(outDir, ENTRY_CONFIG.dossierCaps);
  if (fingerprint(onDisk) !== fingerprint(secondPass)) {
    throw new Error("assembleEntry: dossier on disk does not match a fresh buildDossier rebuild");
  }
  return {
    shots,
    dossierBytes: onDisk.length,
    dossierSha256: fingerprint(onDisk),
  };
}

async function main() {
  const report = await assembleEntry();
  console.log(
    `entry assembled: ${report.shots.length} screenshots, dossier ${report.dossierBytes} bytes, sha256 ${report.dossierSha256}`,
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
