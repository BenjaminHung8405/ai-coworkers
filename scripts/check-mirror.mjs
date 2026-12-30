// scripts/check-mirror.mjs
//
// Leader-run check that the VM skill mirror matches this repo
// for the 7 core skills plus mandatory-on-trigger firmware-iiot.
// Recomputes SHA-256 per file under the mirror and compares
// against scripts/mirror-manifest.json, naming every drifted,
// missing, or extra file inside covered skill dirs.
//
// Deliberately NOT a CI job: CI cannot see the VM mirror, so
// claiming CI coverage for it would be a fiction. The leader
// runs it on the VM after any core-skill change (sync repo ->
// mirror first, regenerate the manifest in the same commit):
//
//   node scripts/check-mirror.mjs
//   node scripts/check-mirror.mjs --mirror <path>
//   node scripts/check-mirror.mjs --manifest <path>
//
// Defaults: --mirror ~/workspace/custom-skills,
// --manifest scripts/mirror-manifest.json next to this script.
// Other non-core dirs in the mirror (beamer_overleaf_deck,
// pipedream_workflow_maintenance, jev_decisions) are out of
// scope and never flagged. Exit 0 = mirror matches manifest;
// exit 1 = drift/missing/extra, each named; exit 2 = usage
// error (unknown or duplicate flag, missing value, unreadable
// manifest or mirror). No dependencies.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

function usageError(message) {
  console.error(`check-mirror: usage error — ${message}`);
  console.error('Usage: node scripts/check-mirror.mjs [--mirror <path>] [--manifest <path>]');
  process.exit(2);
}

function parseArgs(argv) {
  const opts = {
    mirror: path.join(os.homedir(), 'workspace', 'custom-skills'),
    manifest: path.join(SCRIPT_DIR, 'mirror-manifest.json'),
  };
  const seen = new Set();
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    let flag = arg;
    let value = null;
    const eq = arg.indexOf('=');
    if (arg.startsWith('--') && eq !== -1) {
      flag = arg.slice(0, eq);
      value = arg.slice(eq + 1);
    }
    if (flag !== '--mirror' && flag !== '--manifest') {
      usageError(`unknown flag ${arg}`);
    }
    if (seen.has(flag)) usageError(`duplicate flag ${flag}`);
    seen.add(flag);
    if (value === null) {
      i += 1;
      value = argv[i];
    }
    if (!value) usageError(`${flag} needs a path value`);
    opts[flag.slice(2)] = value;
  }
  return opts;
}

function listFiles(dir, prefix, out) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      listFiles(path.join(dir, entry.name), rel, out);
    } else if (entry.isFile()) {
      out.push(rel);
    }
  }
  return out;
}

const opts = parseArgs(process.argv.slice(2));

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(opts.manifest, 'utf8'));
} catch (err) {
  usageError(`cannot read manifest ${opts.manifest}: ${err.message}`);
}
if (!manifest || typeof manifest.files !== 'object' || !Array.isArray(manifest.coreSkills) || !Array.isArray(manifest.mandatorySkills)) {
  usageError(`manifest ${opts.manifest} lacks coreSkills/mandatorySkills/files`);
}
if (!fs.existsSync(opts.mirror) || !fs.statSync(opts.mirror).isDirectory()) {
  usageError(`mirror ${opts.mirror} is not a directory`);
}

const expected = manifest.files;
const problems = [];

for (const [rel, want] of Object.entries(expected)) {
  const file = path.join(opts.mirror, rel);
  if (!fs.existsSync(file)) {
    problems.push(`missing: ${rel}`);
    continue;
  }
  const got = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if (got !== want) problems.push(`drifted: ${rel} (manifest ${want}, mirror ${got})`);
}

for (const skill of [...manifest.coreSkills, ...manifest.mandatorySkills]) {
  for (const rel of listFiles(path.join(opts.mirror, skill), skill, [])) {
    if (!(rel in expected)) problems.push(`extra: ${rel}`);
  }
}

if (problems.length > 0) {
  for (const problem of problems.sort()) {
    console.error(`check-mirror: FAIL — ${problem}`);
  }
  console.error(
    `check-mirror: ${problems.length} problem(s) in ${opts.mirror} vs ${opts.manifest}`,
  );
  process.exit(1);
}

console.log(
  `check-mirror: OK — ${Object.keys(expected).length} files in ` +
    `${manifest.coreSkills.length} core + ${manifest.mandatorySkills.length} mandatory skills match ${opts.manifest}`,
);
