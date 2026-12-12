// scripts/check-correction-rules.mjs
//
// Runner for the correction→rule loop (docs/gates/ci.md).
// Runs every repo-owned check in scripts/correction-rules/CR-*.mjs and
// enforces registry correspondence with docs/correction-rules/registry.md
// in both directions:
//   - every rule script's CR-NNN id must appear in the registry, and
//   - every CR-NNN token in the registry must have a matching script.
//
// Mode contract (plan section 3 RB-5; same contract in the
// registry): the runner takes an explicit, required
// --mode=schema|runtime flag; there is no default. Missing or
// unknown mode, any unknown flag, or a duplicate flag exits 2.
// --now <ISO 8601> is required in runtime mode and rejected
// (exit 2) in schema mode. The runner validates both, then
// forwards exactly those arguments (--mode=<mode>, plus
// --now <value> in runtime mode) to each rule script it spawns.
//
// OBLIGATION for every future rule script: it must accept
// --mode=schema|runtime and, in runtime mode, --now <ISO 8601>
// (it may ignore both), and must reject unknown flags with
// exit 2. A rule that cannot accept the forwarded arguments
// breaks every caller; there is no per-rule opt-out.
//
// Callers:
//   CI (schema mode; structure only, never a clock):
//     node scripts/check-correction-rules.mjs --mode=schema
//   Watchdog (runtime mode): invokes CR-001 directly, never
//   via this runner, against a fetched tree:
//     node scripts/correction-rules/CR-001-stale-checkpoint.mjs --mode=runtime --now <poll time>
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

function usageError(message) {
  console.error(`check-correction-rules: usage error — ${message}`);
  console.error('Usage: node scripts/check-correction-rules.mjs --mode=schema');
  console.error('       node scripts/check-correction-rules.mjs --mode=runtime --now <ISO 8601>');
  process.exit(2);
}

// Same validation as CR-001: explicit mode, no default, fail closed.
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
  if (now !== null) {
    const m = now.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?\s*(Z|[+-]\d{2}(?::?\d{2})?)$/);
    let valid = false;
    if (m) {
      const [, y, mo, d, h, mi, s, tz] = m;
      const offset = tz === 'Z' || tz.includes(':') ? tz : (tz.length === 3 ? `${tz}:00` : `${tz.slice(0, 3)}:${tz.slice(3)}`);
      const daysInMonth = new Date(Date.UTC(+y, +mo, 0)).getUTCDate();
      valid = +mo >= 1 && +mo <= 12 && +d >= 1 && +d <= daysInMonth
        && +h <= 23 && +mi <= 59 && (s === undefined || +s <= 59)
        && !Number.isNaN(new Date(`${y}-${mo}-${d}T${h}:${mi}:${s || '00'}${offset}`).getTime());
    }
    if (!valid) {
      usageError(`--now is not a parseable ISO 8601 timestamp with timezone: ${now}`);
    }
  }
  return { mode, now };
}

const { mode, now } = parseArgs(process.argv.slice(2));
// Forward exactly the validated mode/now arguments, nothing else.
const forwardArgs = [`--mode=${mode}`];
if (mode === 'runtime') forwardArgs.push('--now', now);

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

// Run each rule script with node, forwarding mode/now; relay its
// output, then print one verdict line.
for (const file of scripts) {
  const id = ruleId(file);
  const result = spawnSync(process.execPath, [path.join(RULES_DIR, file), ...forwardArgs], {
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
