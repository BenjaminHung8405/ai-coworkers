// scripts/check-instruction-budget.mjs
//
// Measure how many instruction tokens a role agent loads per task, so the
// team can keep briefs small enough for free models (small effective
// attention windows) instead of guessing.
//
// ESTIMATOR (stated, not hidden): tokens ≈ ceil(chars / 4). This is the
// standard rough rule (1 token ≈ 4 characters ≈ 0.75 words). Word counts
// are reported alongside so anyone can re-derive with a different rule
// (e.g. words × 1.33); the verdict uses chars / 4 only.
//
// WHAT IS MEASURED (the per-task loaded set — what one role agent actually
// reads for one task):
//   scope A: each role card alone (docs/roles/*.md)
//   scope B: role card + docs/workflow.md
//   scope C: role card + workflow + templates (task + handoff + decision-memo)
//   scope D (extra, for honesty): scope C + docs/principles.md — the BA
//             card lists principles.md as must-read, so the real BA load is
//             larger than scope C.
//   scope E: the whole docs/ tree (all *.md under docs/, recursive) —
//             reported for reference only; NOBODY loads all of it per task,
//             so the cap never applies to this scope.
//
// THE CAP applies to scope C only (per role). It is a MANUAL / LOCAL gate:
// this repo has no CI, so nothing enforces it automatically. Run this script
// before changing a role card, the workflow, or a template, and keep every
// role's scope C under the cap (see docs/tooling.md for the current value).
//
// Usage:
//   node scripts/check-instruction-budget.mjs [--cap N] [--root PATH]
//   --cap N    exit 1 if any role's scope C exceeds N tokens (default: report only)
//   --root     repo root (default: parent of scripts/)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(
  process.argv.includes('--root')
    ? process.argv[process.argv.indexOf('--root') + 1]
    : path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
);

const args = process.argv.slice(2);
const capIdx = args.indexOf('--cap');
const CAP = capIdx >= 0 ? Number(args[capIdx + 1]) : null;
if (capIdx >= 0 && (!Number.isFinite(CAP) || CAP <= 0)) {
  console.error('error: --cap needs a positive number');
  process.exit(2);
}

function read(p) {
  return fs.readFileSync(path.join(ROOT, p), 'utf-8');
}

function stats(text) {
  const chars = text.length;
  const words = text.split(/\s+/).filter(Boolean).length;
  const tokens = Math.ceil(chars / 4);
  return { chars, words, tokens };
}

function sumStats(texts) {
  return stats(texts.join('\n'));
}

function mdFilesUnder(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && e.name.endsWith('.md')) out.push(p);
    }
  };
  walk(path.join(ROOT, dir));
  return out.sort();
}

const ROLES = ['ba', 'architect', 'reviewer', 'qa'];
const workflow = read('docs/workflow.md');
const principles = read('docs/principles.md');
const templates = [
  read('templates/task.md'),
  read('templates/handoff.md'),
  read('templates/decision-memo.md'),
];

const rows = [];
for (const role of ROLES) {
  const card = read(`docs/roles/${role}.md`);
  const a = stats(card);
  const b = sumStats([card, workflow]);
  const c = sumStats([card, workflow, ...templates]);
  const d = sumStats([card, workflow, ...templates, principles]);
  rows.push({ role, a, b, c, d });
}

const docsFiles = mdFilesUnder('docs');
const docsAll = sumStats(docsFiles.map((f) => fs.readFileSync(f, 'utf-8')));

const pad = (s, n) => String(s).padStart(n);
console.log(`Instruction budget — repo root: ${ROOT}`);
console.log('Estimator: tokens ≈ ceil(chars / 4); words shown for cross-check.');
console.log('');
console.log('Per-role loaded set (tokens):');
console.log('role       A card   B +workflow   C +templates   D +principles');
for (const r of rows) {
  console.log(
    `${r.role.padEnd(10)} ${pad(r.a.tokens, 6)} ${pad(r.b.tokens, 11)} ${pad(r.c.tokens, 13)} ${pad(r.d.tokens, 13)}`,
  );
}
console.log('');
console.log('Detail (chars / words / tokens):');
for (const r of rows) {
  console.log(
    `${r.role}: A ${r.a.chars}/${r.a.words}/${r.a.tokens}` +
      `  B ${r.b.chars}/${r.b.words}/${r.b.tokens}` +
      `  C ${r.c.chars}/${r.c.words}/${r.c.tokens}` +
      `  D ${r.d.chars}/${r.d.words}/${r.d.tokens}`,
  );
}
console.log('');
console.log(
  `Whole docs/ tree (reference only, ${docsFiles.length} files): ` +
    `${docsAll.chars} chars / ${docsAll.words} words / ~${docsAll.tokens} tokens — cap does NOT apply here.`,
);
const worst = rows.reduce((m, r) => (r.c.tokens > m.c.tokens ? r : m), rows[0]);
console.log(`Largest scope C load: ${worst.role} at ~${worst.c.tokens} tokens.`);

if (CAP !== null) {
  const over = rows.filter((r) => r.c.tokens > CAP);
  if (over.length > 0) {
    console.error(
      `FAIL: scope C exceeds cap ${CAP} for: ` +
        over.map((r) => `${r.role} (~${r.c.tokens})`).join(', '),
    );
    process.exit(1);
  }
  console.log(`PASS: every role's scope C is within cap ${CAP}.`);
}
