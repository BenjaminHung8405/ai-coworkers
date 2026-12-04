// scripts/check-correction-rules.mjs
//
// Runner for the correction→rule loop (PYR-2.5, docs/gates/ci.md).
// Runs every repo-owned check in scripts/correction-rules/CR-*.mjs and
// enforces registry correspondence with docs/correction-rules/registry.md
// in both directions:
//   - every rule script's CR-NNN id must appear in the registry, and
//   - every CR-NNN token in the registry must have a matching script.
// With zero rule scripts, exits 0: the registry is awaiting the next repeat.
//
// Usage:
//   node scripts/check-correction-rules.mjs
//   node scripts/correction-rules/CR-NNN-<slug>.mjs   (one rule, directly)
//
// A rule script is repo-owned Node with no dependencies: exit 0 = pass,
// non-zero = fail, printing `CR-NNN: FAIL — <what is wrong> <file:line>`.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RULES_DIR = path.join(ROOT, 'scripts', 'correction-rules');
const REGISTRY = path.join(ROOT, 'docs', 'correction-rules', 'registry.md');

function ruleId(fileName) {
  const m = fileName.match(/^(CR-\d+)-.*\.mjs$/);
  return m ? m[1] : null;
}

let failures = 0;

if (!fs.existsSync(REGISTRY)) {
  console.log('FAIL — registry missing: docs/correction-rules/registry.md');
  process.exit(1);
}
const registry = fs.readFileSync(REGISTRY, 'utf-8');

const scripts = fs.existsSync(RULES_DIR)
  ? fs.readdirSync(RULES_DIR).filter((f) => ruleId(f)).sort()
  : [];
const ids = scripts.map(ruleId);

// Forward check: every script's id must appear in the registry.
for (const id of ids) {
  if (!registry.includes(id)) {
    console.log(`${id}: FAIL — no registry row in docs/correction-rules/registry.md`);
    failures += 1;
  }
}

// Run each rule script with node; relay its output, then print one verdict line.
for (const file of scripts) {
  const id = ruleId(file);
  const result = spawnSync(process.execPath, [path.join(RULES_DIR, file)], {
    encoding: 'utf-8',
  });
  const childOut = `${result.stdout || ''}${result.stderr || ''}`.trim();
  if (childOut) console.log(childOut);
  if (result.status === 0) {
    console.log(`${id}: PASS`);
  } else {
    const reason = childOut
      ? childOut.split('\n').find((l) => l.includes('FAIL')) || childOut.split('\n')[0]
      : `exited ${result.status}`;
    console.log(`${id}: FAIL — ${reason}`);
    failures += 1;
  }
}

// Reverse check: every CR-NNN token in the registry must have a matching script.
const tokens = [...new Set([...registry.matchAll(/CR-\d+/g)].map((m) => m[0]))];
for (const token of tokens) {
  if (!ids.includes(token)) {
    console.log(`${token}: FAIL — registry row without a matching script in scripts/correction-rules/`);
    failures += 1;
  }
}

if (scripts.length === 0 && failures === 0) {
  console.log('0 correction rules — registry awaiting next repeat');
}

process.exit(failures > 0 ? 1 : 0);
