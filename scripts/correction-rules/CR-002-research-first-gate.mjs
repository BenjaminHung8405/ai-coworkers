// scripts/correction-rules/CR-002-research-first-gate.mjs
//
// CR-002 — research-first gate presence check.
// Origin: TFT incident 2026-12-16 (firmware lacked periodic
// full refresh, SPI too fast for the breadboard, stripes
// persisted; audit vs ESP-IDF/LVGL/TFT_eSPI produced the
// standard checklist) + Ben instruction 2026-12-16 18:32,
// scope-expanded 18:34 to ALL IT tasks. Gate:
// docs/gates/research-first.md. Registry:
// docs/correction-rules/registry.md.
//
// Mode contract (same as CR-001 / the runner): --mode is
// explicit and required, schema|runtime, no default.
// --now <ISO 8601> is required in runtime mode and rejected
// (exit 2) in schema mode. Unknown/duplicate flags exit 2.
// This rule is structural: runtime mode runs the same
// checks as schema (it accepts --now and ignores it), so
// the runner can forward its arguments unchanged.
//
// Checks (both modes): the gate file exists with Trigger,
// Source hierarchy, Checklist, and QA sections plus the
// load-bearing markers (all IT tasks, explicit N/A,
// sourced vs inference, checklist items); workflow Steps
// 1/3/6/7 each mention research-first and workflow links
// the gate; templates/task.md carries the Research-first
// block (trigger, sources, checklist path, deviations) and
// a definition-of-ready line; BA/Architect/QA role cards
// each mention research-first. Also the UI/design catalog
// check (Ben 2026-12-16 18:46): gate section + no-skip
// rule, workflow Step 5, template catalog-check field.
// Exit 0 = pass, 1 = check
// failure (`CR-002: FAIL — ... <file>`), 2 = usage.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function usageError(message) {
  console.error(`CR-002: usage error — ${message}`);
  console.error('Usage: node scripts/correction-rules/CR-002-research-first-gate.mjs --mode=schema');
  console.error('       node scripts/correction-rules/CR-002-research-first-gate.mjs --mode=runtime --now <ISO 8601>');
  process.exit(2);
}

// --- argument parsing: explicit mode, no default, fail closed ---
function parseArgs(argv) {
  let mode = null;
  let now = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    let flag = arg;
    let value = null;
    const eq = arg.indexOf('=');
    if (arg.startsWith('--') && eq !== -1) {
      flag = arg.slice(0, eq);
      value = arg.slice(eq + 1);
    }
    if (flag !== '--mode' && flag !== '--now') usageError(`unknown flag: ${arg}`);
    if (value === null) {
      if (i + 1 >= argv.length) usageError(`${flag} requires a value`);
      value = argv[i + 1];
      i += 1;
    }
    if (value === '') usageError(`${flag} requires a non-empty value`);
    if (flag === '--mode') {
      if (mode !== null) usageError('duplicate --mode');
      mode = value;
    } else {
      if (now !== null) usageError('duplicate --now');
      now = value;
    }
  }
  if (mode === null) usageError('missing required --mode=schema|runtime (no default)');
  if (mode !== 'schema' && mode !== 'runtime') usageError(`unknown mode: ${mode}`);
  if (mode === 'schema' && now !== null) {
    usageError('--now is rejected in schema mode (schema never compares against a clock)');
  }
  if (mode === 'runtime' && now === null) usageError('--now <ISO 8601> is required in runtime mode');
  if (now !== null && Number.isNaN(new Date(now).getTime())) {
    usageError(`--now is not a parseable ISO 8601 timestamp: ${now}`);
  }
  return { mode, now };
}

parseArgs(process.argv.slice(2));

let failures = 0;
function fail(what, file) {
  console.log(`CR-002: FAIL — ${what} ${file}`);
  failures += 1;
}
function read(rel) {
  const abs = path.join(ROOT, rel);
  return fs.existsSync(abs) ? fs.readFileSync(abs, 'utf-8') : null;
}
function requireMarkers(rel, markers) {
  const text = read(rel);
  if (text === null) {
    fail('file missing:', rel);
    return null;
  }
  for (const [label, re] of markers) {
    if (!re.test(text)) fail(`missing ${label} in`, rel);
  }
  return text;
}

// Gate file: sections + load-bearing rules.
requireMarkers('docs/gates/research-first.md', [
  ['Trigger section', /^## Trigger$/m],
  ['Source hierarchy section', /^## Source hierarchy$/m],
  ['Checklist section', /^## Checklist$/m],
  ['QA section', /^## QA/m],
  ['all-IT-tasks trigger', /ALL IT tasks/],
  ['explicit N/A rule', /N\/A/],
  ['no silent skip rule', /[Ss]ilent skip/],
  ['sourced vs inference labelling', /sourced[\s\S]{0,200}inference/],
  ['citation fields', /title, version, section, URL, access date/],
  ['checklist init/config item', /[Ii]nit\/config/],
  ['checklist timing/refresh/rate item', /[Tt]iming\/refresh\/rate/],
  ['checklist error/recovery item', /[Ee]rror\/recovery/],
  ['checklist lifecycle/teardown item', /[Ll]ifecycle\/teardown/],
  ['checklist errata/pitfalls item', /[Ee]rrata\/pitfalls/],
  ['checklist acceptance-test item', /[Aa]cceptance test per item/],
  ['QA Not verified rule', /Not verified/],
  ['UI/design catalog check section', /^## UI\/design catalog check$/m],
  ['catalog no-skip rule', /never skips the catalog/],
  ['ui-ux-pro-max catalog example', /ui-ux-pro-max/],
]);

// Workflow: links the gate; Steps 1/3/6/7 mention it.
const workflow = requireMarkers('docs/workflow.md', [
  ['link to gates/research-first.md', /\(gates\/research-first\.md\)/],
]);
if (workflow !== null) {
  const lines = workflow.split('\n');
  for (const step of [1, 3, 6, 7]) {
    const start = lines.findIndex((l) => new RegExp(`^${step}\\. \\*\\*`).test(l));
    if (start === -1) {
      fail(`workflow Step ${step} not found in`, 'docs/workflow.md');
      continue;
    }
    const block = [lines[start]];
    for (let i = start + 1; i < lines.length && /^ {3}\S/.test(lines[i]); i += 1) {
      block.push(lines[i]);
    }
    if (!/research-first/i.test(block.join('\n'))) {
      fail(`workflow Step ${step} does not mention research-first in`, 'docs/workflow.md');
    }
  }
  const s5 = lines.findIndex((l) => /^5\. \*\*/.test(l));
  const block5lines = s5 === -1 ? [] : [lines[s5]];
  for (let i = s5 + 1; s5 !== -1 && i < lines.length && /^ {3}\S/.test(lines[i]); i += 1) {
    block5lines.push(lines[i]);
  }
  const block5 = block5lines.join('\n');
  if (!/UI\/design/.test(block5) || !/catalog/.test(block5)) {
    fail('workflow Step 5 does not state UI/design catalog check in', 'docs/workflow.md');
  }
}

// Task template: Research-first block + definition of ready.
requireMarkers('templates/task.md', [
  ['Research-first block', /^## Research-first/m],
  ['trigger field', /[Tt]rigger: Y\/N/],
  ['sources field', /[Ss]ources:/],
  ['checklist path field', /[Cc]hecklist path:/],
  ['deviations field', /[Dd]eviations:/],
  ['definition-of-ready research-first line', /research-first/],
  ['UI/design catalog check field', /UI\/design catalog check: pulled\/rejected/],
  ['core/mirror-only none', /core\/mirror only/],
]);

// Role cards: BA / Architect / QA duties.
for (const rel of ['docs/roles/ba.md', 'docs/roles/architect.md', 'docs/roles/qa.md']) {
  requireMarkers(rel, [['research-first duty', /research-first/i]]);
}

process.exit(failures > 0 ? 1 : 0);
