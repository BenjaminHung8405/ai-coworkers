// scripts/check-instruction-budget.mjs
//
// Measure how many instruction tokens an agent loads, so briefs stay
// small enough for free models (small effective attention windows)
// instead of guessing.
//
// DUAL MODE (rebuild RB-3, spec section 4.2, plan section 9.3):
//   old mode (default): scope C enforced exactly as before RB-3.
//     CI keeps invoking `--cap 2500` in old mode until the RB-4d
//     flip, so a real cap is enforced at every commit.
//   new mode (`--mode new`): H1 / H2 / catalog / status caps from
//     spec section 4.2 (+ status cap, spec section 4.7 / plan
//     section 9.7), proven by negative demos at RB-3 and flipped
//     into CI at RB-4d in the same commit as the last slimming
//     edit. There is no report-only new mode: a gate that cannot
//     fail is the old `--cap-d` silent-ignore failure with better
//     manners. Unknown flags are rejected with exit 2 in both
//     modes, so `--cap-d 100` now exits 2 instead of 0.
//
// ESTIMATOR (stated, not hidden): tokens = ceil(chars / 4), where
// chars is the JavaScript string length of the UTF-8-decoded file.
// The estimator is unchanged from the pre-rebuild script so every
// before/after number stays comparable. Accounting, pinned here:
//   - A file component costs ceil(its chars / 4) tokens.
//   - H1 and H2 totals are the sum of their component tokens.
//   - Catalog, status, and the description total each cost
//     ceil(whole-text chars / 4) tokens.
//   - Old-mode scopes keep their historical arithmetic exactly:
//     texts joined with a single newline, then ceil(chars / 4).
//
// OLD MODE scopes (per role; cap applies to scope C only):
//   scope A: role card alone (docs/roles/*.md)
//   scope B: role card + docs/workflow.md
//   scope C: role card + workflow + all 3 templates
//            (templates/task.md + handoff.md + decision-memo.md)
//   scope D: scope C + docs/principles.md — reported only, never
//            enforced; CI passing `--cap-d` for it was the false
//            claim removed at RB-3 (docs/ci.md).
//   Whole docs/ tree: reported for reference only, never capped.
//
// NEW MODE component file sets (spec section 4.2, exact):
//   H1 (cap 1800) = docs/workflow.md + docs/principles.md
//     + the largest of templates/task.md, templates/handoff.md,
//       templates/decision-memo.md (one template is loaded per
//       step; the largest bounds every step — plan section 4
//       RB-4a). Each template is printed; the largest is named.
//   H2 (cap 3400, per role) = H1 + role card + core skill file
//     + incremental core descriptions, where:
//       ba        -> docs/roles/ba.md
//                    + docs/skills/srs-writing/SKILL.md
//       architect -> docs/roles/architect.md
//                    + docs/skills/adr-writing/SKILL.md
//       qa        -> docs/roles/qa.md
//                    + docs/skills/tdd-test-writing/SKILL.md
//       reviewer  -> docs/roles/reviewer.md
//                    + docs/skills/code-review-checklist/SKILL.md
//     Core descriptions are the frontmatter `description` values
//     of the 7 core skills, in this order: srs-writing,
//     adr-writing, tdd-test-writing, code-review-checklist,
//     vn-law-check, statechart, muse_mac_work
//     (docs/skills/<name>/SKILL.md). They occupy context on every
//     turn whether or not the skill is selected. A core skill
//     file that does not exist yet is printed as MISSING and not
//     counted (at RB-3, muse_mac_work lands at RB-4c, so 6 are
//     counted; after RB-4c exactly 7 must be counted — enforce
//     with `--expect-descriptions 7`). A file that exists but
//     whose description cannot be parsed is a FAIL, never a
//     silent skip. Description value text only is measured:
//     folded (`>`) lines joined with single spaces, surrounding
//     quotes stripped, trimmed. The sub-cap (350) applies to
//     ceil(total description chars / 4) across all counted
//     descriptions. The H2 incremental term for a role is
//     ceil((total description chars - own core skill description
//     chars) / 4), because the role's own description is already
//     inside its core skill file term. vn-law-check and
//     statechart bodies are not in H2 (pulled per task against
//     the 8000-token soft cap); muse_mac_work body is leader
//     load, not worker load (spec section 4.2). Only their
//     descriptions count here.
//   Catalog (cap 6000) = whole docs/catalog.md file. Enforcement
//     is on whole-file tokens only. The entry average is
//     reported, not enforced, with this pinned definition
//     (RB-2a QA caveat: the method was unstated): a full entry
//     is a `### ` block under the `## Entries` heading, from its
//     heading line up to (not including) the next `### ` or
//     `## ` heading; entry tokens = ceil(block chars / 4),
//     heading and blank lines included; average = mean of entry
//     tokens over all full entries, shown against the spec
//     section 4.2 reference of 150 tokens/full entry.
//   Status (cap 4000) = whole docs/status.md file.
//
// Usage:
//   node scripts/check-instruction-budget.mjs [--cap N] [--root PATH]
//   node scripts/check-instruction-budget.mjs --mode new
//       [--expect-descriptions N] [--root PATH]
//   --mode old|new           default old; `--mode=new` also works
//   --cap N                  old mode only: exit 1 if any role's
//                            scope C exceeds N (default: report)
//   --expect-descriptions N  new mode only: exit 1 unless exactly
//                            N core descriptions were counted
//   --root PATH              repo root (default: parent of scripts/)
// Exit codes: 0 pass (or old-mode report), 1 cap breach / unparsable
// description / missing required file, 2 usage error (unknown flag,
// bad value, flag in the wrong mode).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function usageError(message) {
  console.error(`error: ${message}`);
  console.error(
    'usage: node scripts/check-instruction-budget.mjs ' +
      '[--mode old|new] [--cap N] [--expect-descriptions N] [--root PATH]',
  );
  process.exit(2);
}

const args = process.argv.slice(2);
let mode = 'old';
let cap = null;
let expectDescriptions = null;
let rootArg = null;
const seen = new Set();
for (let i = 0; i < args.length; i += 1) {
  let flag = args[i];
  let inlineValue = null;
  const eq = flag.indexOf('=');
  if (flag.startsWith('--') && eq > 2) {
    inlineValue = flag.slice(eq + 1);
    flag = flag.slice(0, eq);
  }
  if (!['--mode', '--cap', '--expect-descriptions', '--root'].includes(flag)) {
    usageError(`unknown flag: ${args[i]}`);
  }
  if (seen.has(flag)) usageError(`duplicate flag: ${flag}`);
  seen.add(flag);
  const value = inlineValue !== null ? inlineValue : args[i + 1];
  if (value === undefined || value === '' || value.startsWith('--')) {
    usageError(`${flag} needs a value`);
  }
  if (inlineValue === null) i += 1;
  if (flag === '--mode') {
    if (value !== 'old' && value !== 'new') {
      usageError(`--mode must be old or new, got: ${value}`);
    }
    mode = value;
  } else if (flag === '--cap') {
    cap = Number(value);
    if (!Number.isFinite(cap) || cap <= 0) {
      usageError('--cap needs a positive number');
    }
  } else if (flag === '--expect-descriptions') {
    expectDescriptions = Number(value);
    if (!Number.isInteger(expectDescriptions) || expectDescriptions < 0) {
      usageError('--expect-descriptions needs a non-negative integer');
    }
  } else if (flag === '--root') {
    rootArg = value;
  }
}
if (mode === 'new' && cap !== null) {
  usageError('--cap is old-mode only; new-mode caps are fixed by spec section 4.2');
}
if (mode === 'old' && expectDescriptions !== null) {
  usageError('--expect-descriptions is new-mode only');
}

const ROOT = path.resolve(
  rootArg !== null
    ? rootArg
    : path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
);

function read(rel) {
  try {
    return fs.readFileSync(path.join(ROOT, rel), 'utf-8');
  } catch (err) {
    console.error(`FAIL: cannot read required file ${rel}: ${err.message}`);
    process.exit(1);
  }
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

const ROLES = ['ba', 'architect', 'reviewer', 'qa'];
const TEMPLATES = [
  'templates/task.md',
  'templates/handoff.md',
  'templates/decision-memo.md',
];

function runOldMode() {
  const workflow = read('docs/workflow.md');
  const principles = read('docs/principles.md');
  const templates = TEMPLATES.map(read);

  const rows = [];
  for (const role of ROLES) {
    const card = read(`docs/roles/${role}.md`);
    const a = stats(card);
    const b = sumStats([card, workflow]);
    const c = sumStats([card, workflow, ...templates]);
    const d = sumStats([card, workflow, ...templates, principles]);
    rows.push({ role, a, b, c, d });
  }

  const mdFilesUnder = (dir) => {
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
  };
  const docsFiles = mdFilesUnder('docs');
  const docsAll = sumStats(docsFiles.map((f) => fs.readFileSync(f, 'utf-8')));

  const pad = (s, n) => String(s).padStart(n);
  console.log(`Instruction budget (old mode, scope C) — repo root: ${ROOT}`);
  console.log('Estimator: tokens = ceil(chars / 4); words shown for cross-check.');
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
  console.log('Scope D is reported only, never enforced.');
  const worst = rows.reduce((m, r) => (r.c.tokens > m.c.tokens ? r : m), rows[0]);
  console.log(`Largest scope C load: ${worst.role} at ~${worst.c.tokens} tokens.`);

  if (cap !== null) {
    const over = rows.filter((r) => r.c.tokens > cap);
    if (over.length > 0) {
      console.error(
        `FAIL: scope C exceeds cap ${cap} for: ` +
          over.map((r) => `${r.role} (~${r.c.tokens})`).join(', '),
      );
      process.exit(1);
    }
    console.log(`PASS: every role's scope C is within cap ${cap}.`);
  }
}

const CAPS = { h1: 1800, h2: 3400, catalog: 6000, status: 4000, descriptions: 350 };
const ROLE_CORE_SKILL = {
  ba: 'srs-writing',
  architect: 'adr-writing',
  qa: 'tdd-test-writing',
  reviewer: 'code-review-checklist',
};
const CORE_SKILLS = [
  'srs-writing',
  'adr-writing',
  'tdd-test-writing',
  'code-review-checklist',
  'vn-law-check',
  'statechart',
  'muse_mac_work',
];

function parseDescription(text) {
  const fm = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!fm) return null;
  const lines = fm[1].split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].startsWith('description:')) continue;
    const value = lines[i].slice('description:'.length).trim();
    if (['>', '>-', '|', '|-'].includes(value)) {
      const parts = [];
      for (let j = i + 1; j < lines.length; j += 1) {
        if (/^[ \t]/.test(lines[j])) parts.push(lines[j].trim());
        else break;
      }
      const joined = parts.join(' ').trim();
      return joined === '' ? null : joined;
    }
    if (value === '') return null;
    if (
      value.length >= 2 &&
      value[0] === value[value.length - 1] &&
      (value[0] === '"' || value[0] === "'")
    ) {
      return value.slice(1, -1);
    }
    return value;
  }
  return null;
}

function runNewMode() {
  const failures = [];
  const verdict = (label, tokens, capValue) => {
    const ok = tokens <= capValue;
    console.log(
      `${label}: ${tokens} tokens (cap ${capValue}) ${ok ? 'PASS' : 'FAIL'}`,
    );
    if (!ok) failures.push(`${label} ${tokens} > cap ${capValue}`);
    return ok;
  };

  console.log(`Instruction budget (new mode, H1/H2/catalog/status) — repo root: ${ROOT}`);
  console.log('Estimator: tokens = ceil(chars / 4) per component; totals sum components.');
  console.log('');

  // H1 components.
  const workflow = stats(read('docs/workflow.md'));
  const principles = stats(read('docs/principles.md'));
  const templateStats = TEMPLATES.map((rel) => ({ rel, ...stats(read(rel)) }));
  const largestTemplate = templateStats.reduce(
    (m, t) => (t.tokens > m.tokens ? t : m),
    templateStats[0],
  );
  console.log('H1 components:');
  console.log(`  workflow docs/workflow.md: ${workflow.chars} chars / ${workflow.tokens} tokens`);
  console.log(`  principles docs/principles.md: ${principles.chars} chars / ${principles.tokens} tokens`);
  for (const t of templateStats) {
    console.log(`  template ${t.rel}: ${t.chars} chars / ${t.tokens} tokens`);
  }
  console.log(`  largest template: ${largestTemplate.rel} at ${largestTemplate.tokens} tokens`);
  const h1 = workflow.tokens + principles.tokens + largestTemplate.tokens;
  verdict('H1 total', h1, CAPS.h1);
  console.log('');

  // Core descriptions.
  console.log('Core descriptions (frontmatter description values):');
  const descriptions = [];
  for (const name of CORE_SKILLS) {
    const rel = `docs/skills/${name}/SKILL.md`;
    if (!fs.existsSync(path.join(ROOT, rel))) {
      console.log(`  ${name}: MISSING (${rel} does not exist yet, not counted)`);
      continue;
    }
    const value = parseDescription(read(rel));
    if (value === null) {
      console.log(`  ${name}: UNPARSABLE description in ${rel} FAIL`);
      failures.push(`${name} description unparsable in ${rel}`);
      continue;
    }
    const chars = value.length;
    const tokens = Math.ceil(chars / 4);
    descriptions.push({ name, chars, tokens });
    console.log(`  ${name}: ${chars} chars / ${tokens} tokens`);
  }
  const descChars = descriptions.reduce((s, d) => s + d.chars, 0);
  const descTokens = Math.ceil(descChars / 4);
  console.log(`  descriptions counted: ${descriptions.length}`);
  if (expectDescriptions !== null) {
    const ok = descriptions.length === expectDescriptions;
    console.log(
      `  descriptions counted assertion: expected ${expectDescriptions}, counted ${descriptions.length} ${ok ? 'PASS' : 'FAIL'}`,
    );
    if (!ok) {
      failures.push(
        `descriptions counted ${descriptions.length} != expected ${expectDescriptions}`,
      );
    }
  }
  console.log(`  description total: ${descChars} chars`);
  verdict('Description sub-cap total', descTokens, CAPS.descriptions);
  console.log('');

  // H2 per role.
  console.log('H2 per role (H1 + role card + core skill + incremental descriptions):');
  for (const role of ROLES) {
    const card = stats(read(`docs/roles/${role}.md`));
    const coreName = ROLE_CORE_SKILL[role];
    const coreRel = `docs/skills/${coreName}/SKILL.md`;
    const core = stats(read(coreRel));
    const own = descriptions.find((d) => d.name === coreName);
    const ownChars = own ? own.chars : 0;
    const incremental = Math.ceil((descChars - ownChars) / 4);
    const h2 = h1 + card.tokens + core.tokens + incremental;
    console.log(
      `  ${role}: H1 ${h1} + card docs/roles/${role}.md ${card.tokens}` +
        ` + core skill ${coreRel} ${core.tokens}` +
        ` + incremental descriptions ${incremental}` +
        ` (total ${descChars} chars - own ${ownChars} chars)`,
    );
    verdict(`  H2 ${role}`, h2, CAPS.h2);
  }
  console.log('');

  // Catalog.
  const catalogText = read('docs/catalog.md');
  const catalog = stats(catalogText);
  console.log(`Catalog docs/catalog.md: ${catalog.chars} chars`);
  verdict('Catalog total', catalog.tokens, CAPS.catalog);
  const entriesSection = catalogText.split(/^## Entries$/m)[1];
  let entryBlocks = [];
  if (entriesSection !== undefined) {
    const section = entriesSection.split(/^## /m)[0];
    entryBlocks = section
      .split(/(?=^### )/m)
      .filter((b) => b.startsWith('### '));
  }
  if (entryBlocks.length === 0) {
    console.log('  catalog full entries: 0 found under ## Entries FAIL');
    failures.push('catalog full entries: none found under ## Entries');
  } else {
    const entryTokens = entryBlocks.map((b) => Math.ceil(b.length / 4));
    const entrySum = entryTokens.reduce((s, t) => s + t, 0);
    const average = entrySum / entryBlocks.length;
    console.log(
      `  catalog full entries: ${entryBlocks.length}, entry block tokens sum ${entrySum}, ` +
        `entry average ${average.toFixed(1)} tokens/entry ` +
        `(reference 150, reported only, not enforced)`,
    );
  }
  console.log('');

  // Status.
  const status = stats(read('docs/status.md'));
  console.log(`Status docs/status.md: ${status.chars} chars`);
  verdict('Status total', status.tokens, CAPS.status);
  console.log('');

  if (failures.length > 0) {
    console.error(`FAIL: ${failures.join('; ')}`);
    process.exit(1);
  }
  console.log(
    'PASS: H1, H2 (every role), catalog, status, and description sub-cap within caps.',
  );
}

if (mode === 'new') runNewMode();
else runOldMode();
