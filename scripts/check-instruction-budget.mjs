// scripts/check-instruction-budget.mjs
//
// Measure how many instruction tokens an agent loads, against
// the caps in spec section 4.2 (docs/tooling.md). The
// pre-rebuild dual mode was removed at RB-4d once the slimmed
// harness fit these caps; there is no report-only mode and no
// cap override flag. Unknown flags are rejected with exit 2,
// so a flag that does nothing can never certify a fiction.
//
// ESTIMATOR (stated, not hidden): tokens = ceil(chars / 4),
// chars is the JavaScript string length of the UTF-8-decoded
// file. A file component costs ceil(its chars / 4); totals
// sum components; catalog, status, and the description total
// each cost ceil(whole-text chars / 4).
//
// Component file sets (spec section 4.2, exact):
//   H1 (cap 1800) = docs/workflow.md + docs/principles.md
//     + the largest of templates/task.md, templates/handoff.md,
//       templates/decision-memo.md (one template per step; the
//       largest bounds every step). Each is printed.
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
//     Core descriptions are the frontmatter `description`
//     values of the 7 core skills, in this order: srs-writing,
//     adr-writing, tdd-test-writing, code-review-checklist,
//     vn-law-check, statechart, muse_mac_work
//     (docs/skills/<name>/SKILL.md). They occupy context on
//     every turn whether or not the skill is selected. A
//     missing file is printed MISSING and not counted; an
//     unparsable description is a FAIL, never a silent skip.
//     CI asserts the counted number with
//     `--expect-descriptions 7`. Description value text only:
//     folded (`>`) lines joined with single spaces, quotes
//     stripped, trimmed. Sub-cap 350 applies to
//     ceil(total description chars / 4). The H2 incremental
//     term is ceil((total - own description chars) / 4),
//     because the role's own description is already inside
//     its core skill file term. vn-law-check and statechart
//     bodies are not in H2 (pulled per task against the 8000
//     soft cap); muse_mac_work body is leader load. Only
//     their descriptions count here.
//   Catalog (cap 6400; raised 2026-12-22, Ben-authorized,
//     minimal usable headroom, reason in catalog header)
//     = whole docs/catalog.md.
//     Whole-file tokens only; the entry average is reported, not
//     enforced (full entry = `### ` block under `## Entries`,
//     heading and blanks included, ceil(block chars / 4)).
//   Status (cap 4000) = whole docs/status.md.
//
// Usage:
//   node scripts/check-instruction-budget.mjs
//       [--expect-descriptions N] [--root PATH]
//   --expect-descriptions N  exit 1 unless exactly N core
//                            descriptions were counted
//   --root PATH              repo root (default: parent of
//                            scripts/)
// Exit codes: 0 pass, 1 cap breach / unparsable description /
// missing required file, 2 usage error (unknown flag, bad
// value, duplicate flag).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function usageError(message) {
  console.error(`error: ${message}`);
  console.error(
    'usage: node scripts/check-instruction-budget.mjs ' +
      '[--expect-descriptions N] [--root PATH]',
  );
  process.exit(2);
}

const args = process.argv.slice(2);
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
  if (!['--expect-descriptions', '--root'].includes(flag)) {
    usageError(`unknown flag: ${args[i]}`);
  }
  if (seen.has(flag)) usageError(`duplicate flag: ${flag}`);
  seen.add(flag);
  const value = inlineValue !== null ? inlineValue : args[i + 1];
  if (value === undefined || value === '' || value.startsWith('--')) {
    usageError(`${flag} needs a value`);
  }
  if (inlineValue === null) i += 1;
  if (flag === '--expect-descriptions') {
    expectDescriptions = Number(value);
    if (!Number.isInteger(expectDescriptions) || expectDescriptions < 0) {
      usageError('--expect-descriptions needs a non-negative integer');
    }
  } else if (flag === '--root') {
    rootArg = value;
  }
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

const ROLES = ['ba', 'architect', 'reviewer', 'qa'];
const TEMPLATES = [
  'templates/task.md',
  'templates/handoff.md',
  'templates/decision-memo.md',
];

const CAPS = { h1: 1800, h2: 3400, catalog: 6400, status: 4000, descriptions: 350 };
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

function runBudget() {
  const failures = [];
  const verdict = (label, tokens, capValue) => {
    const ok = tokens <= capValue;
    console.log(
      `${label}: ${tokens} tokens (cap ${capValue}) ${ok ? 'PASS' : 'FAIL'}`,
    );
    if (!ok) failures.push(`${label} ${tokens} > cap ${capValue}`);
    return ok;
  };

  console.log(`Instruction budget (H1/H2/catalog/status) — repo root: ${ROOT}`);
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

runBudget();
