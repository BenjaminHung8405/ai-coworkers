#!/usr/bin/env node
// Validate a project harness manifest
// (docs/gates/project-harness.md, templates/project-harness.json).
// Usage: node scripts/check-project-harness.mjs --demo
//        node scripts/check-project-harness.mjs --file PATH
// Run from an ai-coworkers checkout; PATH is the project
// repo's project-harness.json (leader provides it). The
// checker only reads that file; declared commands run in
// the project repo, never here.
// Exit 0 pass, 1 manifest invalid/unreadable, 2 usage error.
// No dependencies, no network. --file writes nothing;
// --demo writes temp files only and removes them.
// Structure only: whether the declared commands pass is
// proven by running them (clean-state evidence, gate doc).
// Placeholder/example values, inexact runtimes, trivial or
// failure-masking commands, denylisted na_reasons, and
// absurd budgets are rejected so a copied template cannot
// false-pass.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TYPES = new Set(['web', 'api', 'mobile', 'embedded', 'docs', 'mixed']);
const TOP = ['project', 'type', 'setup_command', 'verify_command',
  'environment', 'env_example', 'seed_fixture', 'checks', 'ci',
  'test_quality', 'architecture'];
const USAGE = 'usage: check-project-harness.mjs --demo | --file PATH';
// Caps justified in docs/gates/project-harness.md (CI budget).
const MAX_DURATION_MIN = 120;
const MAX_FLAKY_PCT = 20;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmpty = (v) => typeof v === 'string' && v.trim() !== '';
// Strip control chars/newlines so a manifest value cannot
// forge extra PASS/FAIL lines in the output.
const clean = (v) => String(v).replace(/[\u0000-\u001f\u007f]/g, ' ')
  .trim().slice(0, 80);

// Token match that spares dotted filenames (.env.example):
// the token must not be preceded by a letter/digit/dot, nor
// followed by a letter/digit (so REPLACE_ME, example-app,
// "example values" match; .env.example does not).
function hasToken(text, phrases) {
  return phrases.some((p) => new RegExp(
    `(?<![a-z0-9.])${p.replace(/ /g, '\\s+')}(?![a-z0-9])`, 'i',
  ).test(text));
}
const PLACEHOLDERS = ['replace', 'placeholder', 'example', 'todo',
  'tbd', 'changeme', 'change-me'];
function isPlaceholder(text) {
  return hasToken(text, PLACEHOLDERS)
    || /(?<![a-z0-9.])your[-_]/i.test(text)
    || /<[^<>\s][^<>]*>/.test(text)
    || /(?<![a-z0-9.])x{3,}(?![a-z0-9])/i.test(text);
}
const NA_DENYLIST = ['not needed', 'n/a', 'tbd', 'todo', 'example',
  'placeholder', 'replace'];
// Convenience phrases, matched case-insensitively as whole
// phrases (hyphens/underscores flattened): an na_reason must
// state the specific fact that makes the check not apply,
// never that it is merely not required / optional / no need.
const NA_DENY_PHRASES = ['not required', 'not necessary',
  'unnecessary', 'not applicable to', 'not applicable for',
  'no need', 'no requirement', 'optional'];
function isDeniedNa(text) {
  const norm = text.trim().toLowerCase().replace(/[.!]+$/, '');
  const flat = norm.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');
  return ['none', 'no', 'na', 'skip', 'not applicable'].includes(norm)
    || hasToken(text, NA_DENYLIST)
    || NA_DENY_PHRASES.some((phrase) => new RegExp(
      `(?<![a-z])${phrase}(?![a-z])`).test(flat));
}
// Split into segments with their preceding operator,
// respecting quotes/escapes so quoted text ("a || true" as
// an argument) is not mistaken for shell syntax. `2>&1` and
// `&>` redirections are not background operators.
function splitCommand(command) {
  const parts = [];
  let op = null;
  let cur = '';
  let quote = null;
  for (let i = 0; i < command.length; i += 1) {
    const c = command[i];
    if (quote) {
      cur += c;
      if (c === quote && command[i - 1] !== '\\') quote = null;
      continue;
    }
    if (c === "'" || c === '"') { quote = c; cur += c; continue; }
    const two = command.slice(i, i + 2);
    if (two === '||' || two === '&&') {
      parts.push({ op, seg: cur }); op = two; cur = ''; i += 1; continue;
    }
    if (c === '&' && (command[i - 1] === '>' || command[i + 1] === '>')) {
      cur += c; continue;
    }
    if (c === ';' || c === '|' || c === '&' || c === '\n') {
      parts.push({ op, seg: cur });
      op = c === '\n' ? ';' : c; cur = ''; continue;
    }
    cur += c;
  }
  parts.push({ op, seg: cur });
  return parts;
}
// Drop a trailing shell comment (# at start or after space,
// outside quotes): `exit 0 # done` is still `exit 0`.
function stripComment(seg) {
  let quote = null;
  for (let i = 0; i < seg.length; i += 1) {
    const c = seg[i];
    if (quote) {
      if (c === quote && seg[i - 1] !== '\\') quote = null;
    } else if (c === "'" || c === '"') quote = c;
    else if (c === '#' && (i === 0 || /\s/.test(seg[i - 1]))) {
      return seg.slice(0, i);
    }
  }
  return seg;
}
function normalizeSegment(seg) {
  let s = stripComment(seg).trim().replace(/^[({]+\s*/, '');
  // Strip subshell/group closers, but not the ) that closes
  // a $(...) substitution ($(true) must stay whole).
  while (/[)}]$/.test(s)) {
    if (s.endsWith(')')
      && (s.match(/\$\(/g) ?? []).length >= (s.match(/\)/g) ?? []).length) {
      break;
    }
    s = s.slice(0, -1).trimEnd();
  }
  s = s.replace(/\s*\d*>&\d+/g, ' ')
    .replace(/\s*(?:\d*>>?|&>>?)\s*[^\s]+/g, ' ').trim();
  s = s.replace(/^(?:[A-Za-z_][A-Za-z0-9_]*=(?:'[^']*'|"[^"]*"|\S+)\s+)+/, '');
  s = s.replace(/^(?:command|builtin|exec)\s+/, '');
  return s.trim();
}
// Inner script of `bash/sh -c ...` (flags like -lc allowed),
// unquoted; null when the segment is not a shell -c call.
function shellCInner(s) {
  const m = s.match(/^(?:\S*\/)?(?:bash|sh|zsh|dash|ksh)\s+(?:-\w+\s+)*?-\w*c\w*(?:\s+([\s\S]*))?$/);
  if (!m) return null;
  let inner = (m[1] ?? '').trim();
  if (inner.length >= 2
      && ((inner[0] === "'" && inner.endsWith("'"))
        || (inner[0] === '"' && inner.endsWith('"')))) {
    inner = inner.slice(1, -1);
  }
  return inner;
}
// Substitution body that leaves an empty command exiting 0:
// no-output trivial segments only (true/: /exit 0/! false,
// nested $(true), bash -c of those), or echo/printf whose
// literal output is itself a trivial command (echo true).
// echo/printf with other output runs that output, so it is
// not trivial here (cmd || $(echo ok) fails on `ok`).
function isTrivialSubstitution(body) {
  const echo = body.match(
    /^(?:\S*\/)?(?:echo|printf)(?:\s+-\w+)*(?:\s+['"]?([^'"]+?)['"]?)?$/);
  if (echo) return echo[1] === undefined || isTrivialCommand(echo[1]);
  const parts = splitCommand(body)
    .filter((p) => normalizeSegment(p.seg) !== '');
  return parts.length > 0 && parts.every((p) => {
    const seg = normalizeSegment(p.seg);
    if (/^(?:\S*\/)?(?:echo|printf)(?:\s|$)/.test(seg)) return false;
    const inner = shellCInner(seg);
    if (inner !== null) {
      return inner === '' || isTrivialSubstitution(inner);
    }
    return isTrivialSegment(p.seg);
  });
}
// A segment that always exits 0 and proves nothing: true
// (any path, e.g. /bin/true), :, exit/return 0, echo/printf
// only, ! false, bash/sh -c running only such segments, or
// a lone command substitution with no output and exit 0
// ($(true), `true`, $(echo true)): the empty result runs
// nothing and the substitution status (0) is the result.
function isTrivialSegment(seg) {
  const s = normalizeSegment(seg);
  if (s === '') return false;
  const inner = shellCInner(s);
  if (inner !== null) return inner === '' || isTrivialCommand(inner);
  const sub = s.match(/^\$\(([\s\S]*)\)$/) || s.match(/^`([\s\S]*)`$/);
  if (sub) return isTrivialSubstitution(sub[1].trim());
  return /^(?:\S*\/)?true(?:\s+[\s\S]*)?$/.test(s)
    || /^:(?:\s+[\s\S]*)?$/.test(s)
    || /^(?:exit|return)\s+0+$/.test(s)
    || /^(?:\S*\/)?(?:echo|printf)(?:\s+[\s\S]*)?$/.test(s)
    || /^!\s*(?:\S*\/)?false(?:\s+[\s\S]*)?$/.test(s);
}
function isTrivialCommand(command) {
  const parts = splitCommand(command)
    .filter((p) => normalizeSegment(p.seg) !== '');
  return parts.length > 0 && parts.every((p) => isTrivialSegment(p.seg));
}
// 'trivial' when every segment proves nothing; 'masking'
// when a segment can hide a real command's failure or keep
// it from running: trivial after || or ; or & (|| true,
// || :, || exit 0, || echo, || $(true), ; true, ; exit 0,
// with or without a comment), trivial before || (true ||
// cmd, echo ok || cmd: || short-circuits, cmd never runs),
// any trivial segment of a pipeline (cmd | true, echo x |
// cmd), a leading ! inverting a segment's status (! cmd),
// a trailing & backgrounding the command (cmd &: the shell
// exits 0 without waiting), or any of these inside
// bash/sh -c (bash -c 'cmd || true', bash -c '! cmd').
// A trivial segment before the real command joined by ; or
// &&, or after &&, cannot hide its failure and is allowed
// (echo start; cmd, echo start && cmd, cmd && echo ok);
// quoted shell syntax is an argument, not syntax.
function commandProblem(command) {
  const rawParts = splitCommand(command);
  const parts = rawParts
    .filter((p) => normalizeSegment(p.seg) !== '');
  // Trailing &: only empty/comment segments after the last
  // real one, joined by & (cmd &, cmd & # done, cmd &\n).
  // Mid-command & (server & curl ...) is not trailing.
  let lastReal = -1;
  rawParts.forEach((p, i) => {
    if (normalizeSegment(p.seg) !== '') lastReal = i;
  });
  if (rawParts.slice(lastReal + 1).some((p) => p.op === '&')) {
    return 'masking';
  }
  // Leading ! inverts exit status (! cmd, time ! cmd,
  // (! cmd)); `test ! -f x` does not start with !.
  if (parts.some((p) => /^(?:time\s+)?!(?:\s|\(|\{|$)/
    .test(normalizeSegment(p.seg)))) {
    return 'masking';
  }
  if (parts.length > 0 && parts.every((p) => isTrivialSegment(p.seg))) {
    return 'trivial';
  }
  for (let i = 0; i < parts.length; i += 1) {
    const inner = shellCInner(normalizeSegment(parts[i].seg));
    if (inner !== null && inner !== '' && commandProblem(inner)) {
      return 'masking';
    }
    if (!isTrivialSegment(parts[i].seg)) continue;
    const nextOp = parts[i + 1]?.op;
    if (['||', ';', '&', '|'].includes(parts[i].op)
      || nextOp === '|' || nextOp === '||') {
      return 'masking';
    }
  }
  return null;
}
function isFloatingRuntime(runtime) {
  return hasToken(runtime, ['latest', 'current', 'stable', 'lts',
    'floating', 'unpinned', 'main', 'master', 'head'])
    || /\d+\.(x|\*)(?![a-z0-9])/i.test(runtime)
    || /(^|[\s:=])(\*|>=|<=|>|<|~|\^)/.test(runtime)
    || /\d\s*\+/.test(runtime)
    || /\b(?:or|and)\s+(?:later|higher|newer|above|greater)\b/i.test(runtime)
    || /\b(?:at least|minimum|no less than)\b/i.test(runtime)
    || /\d+(?:\.\d+)?\s*-\s*\d/.test(runtime)
    || /\d+(?:\.\d+)?\s+to\s+\d/.test(runtime);
}
const PIN_FILE = /\.(nvmrc|node-version|python-version|ruby-version|tool-versions|go-version|java-version|sdkmanrc|terraform-version)\b|rust-toolchain|global\.json/;
// Exact means x.y or x.y.z (not part of a longer dotted
// sequence), or a version-file reference that pins it.
const EXACT_VERSION = /(?<![\d.])v?\d+\.\d+(?:\.\d+)?(?!\d)(?!\.\d)/i;
// A named runtime at major-only precision (Node 26) is not
// exact even beside another runtime's exact version, unless
// a version file pins it.
const MAJOR_ONLY = /\b(?:node|python|ruby|php|java|go|deno|bun|rust|dotnet|sdk)\s+v?\d+(?![\d.])/i;
function runtimeProblem(runtime) {
  if (isFloatingRuntime(runtime)) return 'floating';
  if (!EXACT_VERSION.test(runtime) && !PIN_FILE.test(runtime)) {
    return 'inexact';
  }
  if (MAJOR_ONLY.test(runtime) && !PIN_FILE.test(runtime)) {
    return 'inexact';
  }
  return null;
}

function checkString(errors, value, field, { command = false, na = false } = {}) {
  if (!nonEmpty(value)) return false;
  if (isPlaceholder(value)) {
    errors.push(`${field}: placeholder/example value; fix: replace every REPLACE/example placeholder with the project's real value`);
  }
  if (na && isDeniedNa(value)) {
    errors.push(`${field}: denylisted na_reason; fix: give a specific, reviewable reason (never "not needed"/"not required"/"optional"/"n/a")`);
  }
  if (command && commandProblem(value) === 'trivial') {
    errors.push(`${field}: trivial command (true/echo-only) proves nothing; fix: declare the real command that can fail`);
  } else if (command && commandProblem(value) === 'masking') {
    errors.push(`${field}: failure-masking command (true || cmd / cmd || true / || $(true) / ! cmd / trailing &) can hide a failing command or keep it from running; fix: remove the masking segment so this command exits non-zero on failure`);
  }
  return true;
}

function exactKeys(errors, obj, allowed, field) {
  if (!isObject(obj)) {
    errors.push(`${field}: must be an object; fix: provide {${allowed.join(', ')}}`);
    return false;
  }
  for (const k of allowed) {
    if (!(k in obj)) {
      errors.push(`${field}.${k}: missing; fix: add ${k} (see templates/project-harness.json)`);
    }
  }
  for (const k of Object.keys(obj)) {
    if (!allowed.includes(k)) {
      errors.push(`${field}.${k}: unknown field; fix: remove ${k} or rename it to a documented field`);
    }
  }
  return true;
}

// {<key>} xor {na_reason}; key is 'command' or 'path'.
function valueOrNa(errors, value, field, key = 'command') {
  if (!isObject(value)) {
    errors.push(`${field}: must be {${key}} or {na_reason}; fix: declare exactly one of ${key} / na_reason`);
    return;
  }
  for (const k of Object.keys(value)) {
    if (![key, 'na_reason'].includes(k)) {
      errors.push(`${field}.${k}: unknown field; fix: remove ${k}, keep only ${key} or na_reason`);
    }
  }
  const hasValue = key in value;
  const hasNa = 'na_reason' in value;
  if (hasValue && hasNa) {
    errors.push(`${field}: both ${key} and na_reason present; fix: keep exactly one`);
  } else if (!hasValue && !hasNa) {
    errors.push(`${field}: neither ${key} nor na_reason present; fix: add a ${key}, or an na_reason stating why it does not apply`);
  } else {
    const k = hasValue ? key : 'na_reason';
    if (!nonEmpty(value[k])) {
      errors.push(`${field}.${k}: must be a non-empty string; fix: write the exact ${k === 'command' ? 'copy-paste command' : k === 'path' ? 'repo-relative path' : 'specific reason it does not apply'}`);
    } else {
      checkString(errors, value[k], `${field}.${k}`,
        { command: k === 'command', na: k === 'na_reason' });
    }
  }
}

function validate(m) {
  const errors = [];
  if (!isObject(m)) {
    return ['manifest: must be a JSON object; fix: copy templates/project-harness.json and replace every REPLACE placeholder'];
  }
  exactKeys(errors, m, TOP, 'manifest');
  if ('project' in m) {
    if (!nonEmpty(m.project)) {
      errors.push('project: must be a non-empty string; fix: name the project');
    } else {
      checkString(errors, m.project, 'project');
    }
  }
  const typeKnown = TYPES.has(m.type);
  if ('type' in m && !typeKnown) {
    errors.push(`type: ${JSON.stringify(clean(m.type))} is not a known project type; fix: use one of ${[...TYPES].join('/')}`);
  }
  for (const field of ['setup_command', 'verify_command']) {
    if (!(field in m)) continue;
    if (!nonEmpty(m[field])) {
      errors.push(`${field}: must be one exact non-empty command; fix: declare the copy-paste ${field === 'setup_command' ? 'setup (clean checkout, idempotent)' : 'verify (deterministic, no network/secrets/production)'} command`);
    } else {
      checkString(errors, m[field], field, { command: true });
    }
  }
  if ('environment' in m
      && exactKeys(errors, m.environment, ['runtime', 'lockfiles'], 'environment')) {
    if ('runtime' in m.environment) {
      const runtime = m.environment.runtime;
      if (!nonEmpty(runtime)) {
        errors.push('environment.runtime: must name the pinned runtime/toolchain versions; fix: point at the version pin (e.g. .nvmrc), never "latest"');
      } else {
        checkString(errors, runtime, 'environment.runtime');
        if (runtimeProblem(runtime) === 'floating') {
          errors.push('environment.runtime: floating runtime (latest/range/or-later/+); fix: pin an exact x.y or x.y.z version or name the version file that pins it');
        } else if (runtimeProblem(runtime) === 'inexact') {
          errors.push('environment.runtime: no exact version or version file (major-only does not pin); fix: give an exact x.y or x.y.z version or the version file (e.g. .nvmrc)');
        }
      }
    }
    if ('lockfiles' in m.environment) {
      const lockfiles = m.environment.lockfiles;
      if (!Array.isArray(lockfiles) || lockfiles.some((f) => !nonEmpty(f))) {
        errors.push('environment.lockfiles: must be an array of non-empty lockfile paths; fix: list every lockfile setup installs from');
      } else {
        lockfiles.forEach((f, i) =>
          checkString(errors, f, `environment.lockfiles[${i}]`));
        if (new Set(lockfiles).size !== lockfiles.length) {
          errors.push('environment.lockfiles: duplicate entries; fix: list each lockfile once');
        }
        if (lockfiles.length === 0 && typeKnown && m.type !== 'docs') {
          errors.push('environment.lockfiles: empty, but only docs projects may declare no lockfiles; fix: list every lockfile setup installs from');
        }
      }
    }
  }
  if ('env_example' in m) valueOrNa(errors, m.env_example, 'env_example', 'path');
  if ('seed_fixture' in m) valueOrNa(errors, m.seed_fixture, 'seed_fixture');
  if ('checks' in m
      && exactKeys(errors, m.checks, ['smoke', 'preview', 'hil'], 'checks')) {
    for (const k of ['smoke', 'preview', 'hil']) {
      if (k in m.checks) valueOrNa(errors, m.checks[k], `checks.${k}`);
    }
    // Smoke is required for every type; HIL is required
    // where behaviour is hardware/device-dependent.
    if (isObject(m.checks.smoke) && 'na_reason' in m.checks.smoke
        && !('command' in m.checks.smoke)) {
      errors.push('checks.smoke: command required for every project type; fix: declare the smoke command verify runs (boot + one core flow)');
    }
    if ((m.type === 'embedded' || m.type === 'mobile')
        && isObject(m.checks.hil) && 'na_reason' in m.checks.hil
        && !('command' in m.checks.hil)) {
      errors.push(`checks.hil: command required for ${m.type} projects; fix: declare the bench/real-device HIL command (separate evidence, never inside verify)`);
    }
  }
  if ('ci' in m
      && exactKeys(errors, m.ci, ['duration_budget_min', 'flaky_budget'], 'ci')) {
    const { duration_budget_min: duration, flaky_budget: flaky } = m.ci;
    if ('duration_budget_min' in m.ci
        && !(typeof duration === 'number' && Number.isFinite(duration)
          && duration > 0 && duration <= MAX_DURATION_MIN)) {
      errors.push(`ci.duration_budget_min: must be a number > 0 and <= ${MAX_DURATION_MIN} (CI wall-time budget in minutes); fix: record a real budget within the cap, e.g. 15`);
    }
    if ('flaky_budget' in m.ci
        && !(typeof flaky === 'number' && Number.isFinite(flaky)
          && flaky >= 0 && flaky <= MAX_FLAKY_PCT)) {
      errors.push(`ci.flaky_budget: must be a number 0-${MAX_FLAKY_PCT} (max % of CI runs failing from flake per rolling month); fix: record a real budget within the cap, e.g. 1`);
    }
  }
  if ('test_quality' in m && exactKeys(errors, m.test_quality,
      ['fail_before_fix', 'negative_case'], 'test_quality')) {
    if ('fail_before_fix' in m.test_quality
        && m.test_quality.fail_before_fix !== true) {
      errors.push('test_quality.fail_before_fix: must be true; fix: regression tests fail before the fix and pass after, with the failing run recorded');
    }
    if ('negative_case' in m.test_quality) {
      valueOrNa(errors, m.test_quality.negative_case,
        'test_quality.negative_case');
    }
  }
  if ('architecture' in m) valueOrNa(errors, m.architecture, 'architecture');
  return errors;
}

function usageError(message) {
  const err = new Error(message);
  err.exitCode = 2;
  return err;
}

function parseArgs(args) {
  if (args.length === 1 && args[0] === '--demo') return { mode: 'demo' };
  if (args.length === 2 && args[0] === '--file'
      && args[1] !== '' && !args[1].startsWith('--')) {
    return { mode: 'file', path: args[1] };
  }
  if (args.length === 1 && args[0].startsWith('--file=')
      && args[0].length > '--file='.length) {
    return { mode: 'file', path: args[0].slice('--file='.length) };
  }
  throw usageError(`bad arguments: ${args.map(clean).join(' ') || '(none)'}`);
}

// Returns { manifest } or { error } (message names the fix).
function readManifest(filePath) {
  let text;
  try {
    text = fs.readFileSync(filePath, 'utf-8');
  } catch (err) {
    return { error: `FAIL ${clean(filePath)}: cannot read manifest (${err.code ?? clean(err.message)}); fix: pass an existing project-harness.json path` };
  }
  try {
    return { manifest: JSON.parse(text) };
  } catch (err) {
    return { error: `FAIL ${clean(filePath)}: invalid JSON (${clean(err.message)}); fix: correct the JSON syntax, starting from templates/project-harness.json` };
  }
}

const passLine = (m) => `PASS project-harness ${clean(m.project)} (${m.type}): setup/verify, environment, checks, CI budgets declared`;

// Valid example fixture: the demo proves a real manifest
// passes; the shipped template must not (REPLACE values).
const VALID = {
  project: 'demo-web-app',
  type: 'web',
  setup_command: 'npm ci',
  verify_command: 'npm run verify',
  environment: { runtime: 'Node 26.10.0 pinned in .nvmrc', lockfiles: ['package-lock.json'] },
  env_example: { path: '.env.example' },
  seed_fixture: { command: 'npm run seed:test' },
  checks: {
    smoke: { command: 'npm run smoke' },
    preview: { command: 'npm run preview:check' },
    hil: { na_reason: 'no hardware in this project' },
  },
  ci: { duration_budget_min: 15, flaky_budget: 1 },
  test_quality: {
    fail_before_fix: true,
    negative_case: { command: 'npm run test:negative' },
  },
  architecture: { command: 'npm run check:boundaries' },
};

function runDemo() {
  let failures = 0;
  const check = (ok, label, detail = '') => {
    if (ok) {
      console.log(`PASS demo: ${label}`);
    } else {
      failures += 1;
      console.error(`FAIL demo: ${label}${detail ? `: ${detail}` : ''}`);
    }
  };
  const validErrors = validate(structuredClone(VALID));
  check(validErrors.length === 0, 'valid manifest accepted',
    validErrors.join('; '));
  const variants = [
    ['docs type with empty lockfiles accepted', (m) => {
      m.type = 'docs';
      m.environment.lockfiles = [];
    }],
    ['embedded type with HIL command accepted', (m) => {
      m.type = 'embedded';
      m.checks.hil = { command: 'npm run hil:bench' };
    }],
    ['env_example na_reason accepted', (m) => {
      m.env_example = { na_reason: 'no environment variables are read' };
    }],
    ['runtime x.y version accepted', (m) => {
      m.environment.runtime = 'Node 26.10';
    }],
    ['runtime version-file reference accepted', (m) => {
      m.environment.runtime = 'Node pinned in .nvmrc';
    }],
    ['echo before real command accepted', (m) => {
      m.verify_command = 'echo starting && npm run verify';
    }],
    ['echo start; real command accepted', (m) => {
      m.verify_command = 'echo start; npm run verify';
    }],
    ['real command && echo ok accepted', (m) => {
      m.verify_command = 'npm run verify && echo ok';
    }],
    ['quoted shell syntax argument accepted', (m) => {
      m.verify_command = 'npm run verify -- --pattern "true || echo; ! cmd & $(true)"';
    }],
    ['redirection 2>&1 accepted (not background)', (m) => {
      m.verify_command = 'npm run verify 2>&1';
    }],
  ];
  for (const [name, mutate] of variants) {
    const m = structuredClone(VALID);
    mutate(m);
    const errors = validate(m);
    check(errors.length === 0, name, errors.join('; '));
  }
  const negatives = [
    ['missing setup_command', (m) => { delete m.setup_command; }, 'setup_command'],
    ['missing verify_command', (m) => { delete m.verify_command; }, 'verify_command'],
    ['empty setup_command', (m) => { m.setup_command = '   '; }, 'setup_command'],
    ['empty verify_command', (m) => { m.verify_command = ''; }, 'verify_command'],
    ['placeholder project', (m) => { m.project = 'REPLACE_WITH_PROJECT_NAME'; }, 'project'],
    ['example project', (m) => { m.project = 'example-web-app'; }, 'project'],
    ['placeholder setup_command',
      (m) => { m.setup_command = 'REPLACE_WITH_SETUP_COMMAND'; }, 'setup_command'],
    ['example verify_command',
      (m) => { m.verify_command = 'npm run example-verify'; }, 'verify_command'],
    ['trivial setup_command true', (m) => { m.setup_command = 'true'; }, 'setup_command'],
    ['echo-only verify_command',
      (m) => { m.verify_command = 'echo all good'; }, 'verify_command'],
    ['chained echo/true verify_command',
      (m) => { m.verify_command = 'echo ok && true'; }, 'verify_command'],
    ['echo-only smoke command',
      (m) => { m.checks.smoke = { command: 'echo smoke' }; }, 'checks.smoke.command'],
    ['masking verify || true',
      (m) => { m.verify_command = 'npm run verify || true'; }, 'verify_command'],
    ['masking verify || :',
      (m) => { m.verify_command = 'npm run verify || :'; }, 'verify_command'],
    ['masking verify || exit 0',
      (m) => { m.verify_command = 'npm run verify || exit 0'; }, 'verify_command'],
    ['masking verify || echo',
      (m) => { m.verify_command = 'npm run verify || echo failed'; }, 'verify_command'],
    ['masking verify ; true',
      (m) => { m.verify_command = 'npm run verify; true'; }, 'verify_command'],
    ['masking verify ; exit 0',
      (m) => { m.verify_command = 'npm run verify; exit 0'; }, 'verify_command'],
    ['masking verify ; echo',
      (m) => { m.verify_command = 'npm run verify; echo done'; }, 'verify_command'],
    ['masking pipe to true',
      (m) => { m.verify_command = 'npm run verify | true'; }, 'verify_command'],
    ['trivial pipe producer segment',
      (m) => { m.verify_command = 'echo ok | npm run verify'; }, 'verify_command'],
    ['trivial /bin/true setup',
      (m) => { m.setup_command = '/bin/true'; }, 'setup_command'],
    ['masking verify || /bin/true',
      (m) => { m.verify_command = 'npm run verify || /usr/bin/true'; },
      'verify_command'],
    ['trivial bash -c true',
      (m) => { m.verify_command = 'bash -c true'; }, 'verify_command'],
    ['trivial sh -c exit 0',
      (m) => { m.verify_command = "sh -c 'exit 0'"; }, 'verify_command'],
    ['masking verify || bash -c true',
      (m) => { m.verify_command = 'npm run verify || bash -c true'; },
      'verify_command'],
    ['masking inside bash -c',
      (m) => { m.verify_command = "bash -c 'npm run verify || true'"; },
      'verify_command'],
    ['trivial exit 0 with comment',
      (m) => { m.verify_command = 'exit 0 # all good'; }, 'verify_command'],
    ['masking || exit 0 with comment',
      (m) => { m.verify_command = 'npm run verify || exit 0 # ignore'; },
      'verify_command'],
    ['masking smoke || true (any declared command)',
      (m) => { m.checks.smoke = { command: 'npm run smoke || true' }; },
      'checks.smoke.command'],
    ['masking true before || verify (cmd never runs)',
      (m) => { m.verify_command = 'true || npm run verify'; },
      'verify_command'],
    ['masking echo before || setup (cmd never runs)',
      (m) => { m.setup_command = 'echo ok || npm ci'; }, 'setup_command'],
    ['masking true before || smoke (any declared command)',
      (m) => { m.checks.smoke = { command: 'true || npm run smoke' }; },
      'checks.smoke.command'],
    ['masking leading ! verify (inverted status)',
      (m) => { m.verify_command = '! npm run verify'; }, 'verify_command'],
    ['masking leading ! architecture (any declared command)',
      (m) => { m.architecture = { command: '! npm run check:boundaries' }; },
      'architecture.command'],
    ['masking leading ! inside bash -c',
      (m) => { m.verify_command = "bash -c '! npm run verify'"; },
      'verify_command'],
    ['masking trailing & verify (backgrounded)',
      (m) => { m.verify_command = 'npm run verify &'; }, 'verify_command'],
    ['masking trailing & preview (any declared command)',
      (m) => { m.checks.preview = { command: 'npm run preview:check &' }; },
      'checks.preview.command'],
    ['masking trailing & inside bash -c',
      (m) => { m.verify_command = "bash -c 'npm run verify &'"; },
      'verify_command'],
    ['masking verify || $(true)',
      (m) => { m.verify_command = 'npm run verify || $(true)'; },
      'verify_command'],
    ['masking verify || backtick true',
      (m) => { m.verify_command = 'npm run verify || `true`'; },
      'verify_command'],
    ['masking negative_case || $(true) (any declared command)',
      (m) => {
        m.test_quality.negative_case = { command: 'npm run test:negative || $(true)' };
      },
      'test_quality.negative_case.command'],
    ['runtime latest',
      (m) => { m.environment.runtime = 'Node latest'; }, 'environment.runtime'],
    ['runtime floating x-version',
      (m) => { m.environment.runtime = 'Node 26.x'; }, 'environment.runtime'],
    ['runtime range',
      (m) => { m.environment.runtime = 'Node >=26'; }, 'environment.runtime'],
    ['runtime names no pin',
      (m) => { m.environment.runtime = 'Node pinned somehow'; }, 'environment.runtime'],
    ['runtime major-only',
      (m) => { m.environment.runtime = 'Node 26'; }, 'environment.runtime'],
    ['runtime banana 1',
      (m) => { m.environment.runtime = 'banana 1'; }, 'environment.runtime'],
    ['runtime plus suffix',
      (m) => { m.environment.runtime = 'Node 26.10+'; }, 'environment.runtime'],
    ['runtime or later',
      (m) => { m.environment.runtime = 'Node 26.10 or later'; },
      'environment.runtime'],
    ['runtime or higher',
      (m) => { m.environment.runtime = 'Node 26.10 or higher'; },
      'environment.runtime'],
    ['runtime hyphen range',
      (m) => { m.environment.runtime = 'Node 26.10 - 27.0'; },
      'environment.runtime'],
    ['runtime exact range floor',
      (m) => { m.environment.runtime = 'Node >=26.10.0'; },
      'environment.runtime'],
    ['lockfiles empty for web',
      (m) => { m.environment.lockfiles = []; }, 'environment.lockfiles'],
    ['placeholder lockfile',
      (m) => { m.environment.lockfiles = ['REPLACE_LOCKFILE']; },
      'environment.lockfiles[0]'],
    ['env_example both path+na_reason',
      (m) => { m.env_example = { path: '.env.example', na_reason: 'x y z' }; },
      'env_example'],
    ['env_example neither',
      (m) => { m.env_example = {}; }, 'env_example'],
    ['env_example placeholder path',
      (m) => { m.env_example = { path: 'REPLACE_ENV_PATH' }; }, 'env_example.path'],
    ['seed both command+na_reason',
      (m) => { m.seed_fixture = { command: 'npm run seed', na_reason: 'has state' }; }, 'seed_fixture'],
    ['smoke neither command nor na_reason',
      (m) => { m.checks.smoke = {}; }, 'checks.smoke'],
    ['smoke na_reason (command required)',
      (m) => { m.checks.smoke = { na_reason: 'no bootable app surface' }; },
      'checks.smoke'],
    ['hil na_reason for embedded',
      (m) => { m.type = 'embedded'; }, 'checks.hil'],
    ['hil na_reason for mobile',
      (m) => { m.type = 'mobile'; }, 'checks.hil'],
    ['architecture both command+na_reason',
      (m) => { m.architecture = { command: 'npm run check', na_reason: 'flat layout' }; }, 'architecture'],
    ['negative_case neither',
      (m) => { m.test_quality.negative_case = {}; },
      'test_quality.negative_case'],
    ['empty na_reason', (m) => { m.checks.hil = { na_reason: ' ' }; },
      'checks.hil.na_reason'],
    ['na_reason not needed',
      (m) => { m.checks.hil = { na_reason: 'Not Needed' }; },
      'checks.hil.na_reason'],
    ['na_reason n/a',
      (m) => { m.seed_fixture = { na_reason: 'N/A' }; },
      'seed_fixture.na_reason'],
    ['na_reason tbd',
      (m) => { m.architecture = { na_reason: 'TBD later' }; },
      'architecture.na_reason'],
    ['na_reason NOT REQUIRED (case-insensitive)',
      (m) => { m.checks.hil = { na_reason: 'NOT REQUIRED here' }; },
      'checks.hil.na_reason'],
    ['na_reason unnecessary',
      (m) => { m.seed_fixture = { na_reason: 'Unnecessary for this app' }; },
      'seed_fixture.na_reason'],
    ['na_reason not applicable to',
      (m) => { m.checks.hil = { na_reason: 'not applicable to this project' }; },
      'checks.hil.na_reason'],
    ['na_reason not applicable for',
      (m) => { m.checks.preview = { na_reason: 'Not Applicable For docs' }; },
      'checks.preview.na_reason'],
    ['na_reason no need',
      (m) => { m.architecture = { na_reason: 'no need for a boundary check' }; },
      'architecture.na_reason'],
    ['na_reason optional',
      (m) => { m.checks.preview = { na_reason: 'this preview is optional' }; },
      'checks.preview.na_reason'],
    ['duration budget zero', (m) => { m.ci.duration_budget_min = 0; },
      'ci.duration_budget_min'],
    ['duration budget string', (m) => { m.ci.duration_budget_min = '15'; },
      'ci.duration_budget_min'],
    ['duration budget absurd (over cap)',
      (m) => { m.ci.duration_budget_min = MAX_DURATION_MIN + 1; },
      'ci.duration_budget_min'],
    ['flaky budget negative', (m) => { m.ci.flaky_budget = -1; },
      'ci.flaky_budget'],
    ['flaky budget absurd (over cap)',
      (m) => { m.ci.flaky_budget = MAX_FLAKY_PCT + 1; },
      'ci.flaky_budget'],
    ['fail_before_fix false',
      (m) => { m.test_quality.fail_before_fix = false; },
      'test_quality.fail_before_fix'],
    ['unknown top field', (m) => { m.extra_field = 1; }, 'manifest.extra_field'],
    ['missing ci', (m) => { delete m.ci; }, 'manifest.ci'],
    ['missing env_example', (m) => { delete m.env_example; },
      'manifest.env_example'],
    ['unknown nested field', (m) => { m.environment.extra = 1; },
      'environment.extra'],
    ['missing checks.hil', (m) => { delete m.checks.hil; }, 'checks.hil'],
    ['unknown type', (m) => { m.type = 'game'; }, 'type'],
    ['lockfiles not array',
      (m) => { m.environment.lockfiles = 'package-lock.json'; },
      'environment.lockfiles'],
    ['empty runtime', (m) => { m.environment.runtime = ''; },
      'environment.runtime'],
    ['empty project', (m) => { m.project = ' '; }, 'project'],
  ];
  for (const [name, mutate, field] of negatives) {
    const m = structuredClone(VALID);
    mutate(m);
    const errors = validate(m);
    check(errors.some((e) => e.includes(field) && e.includes('fix:')),
      `negative: ${name} rejected naming ${field} + fix`,
      errors.join('; ') || '(no errors)');
  }
  const usageCases = [[], ['--bogus'], ['--demo', '--file', 'x'], ['--file'],
    ['--file='], ['--demo', 'extra'], ['--file', 'a', '--file', 'b']];
  for (const args of usageCases) {
    try {
      parseArgs(args);
      check(false, `usage: [${args.join(' ')}] accepted, want exit 2`);
    } catch (err) {
      check(err.exitCode === 2,
        `usage: [${args.join(' ') || '(none)'}] exits 2`, err.message);
    }
  }
  // File-path cases via temp files: invalid JSON and
  // unreadable/missing must fail naming the fix; a valid
  // file passes; PASS output is sanitized to one line.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-demo-'));
  try {
    const badJson = path.join(dir, 'bad.json');
    fs.writeFileSync(badJson, '{ not json');
    const bad = readManifest(badJson);
    check(Boolean(bad.error) && bad.error.includes('invalid JSON')
      && bad.error.includes('fix:'),
    'file: invalid JSON rejected naming fix', bad.error ?? '(no error)');
    const missing = readManifest(path.join(dir, 'missing.json'));
    check(Boolean(missing.error) && missing.error.includes('cannot read')
      && missing.error.includes('fix:'),
    'file: unreadable/missing rejected naming fix',
    missing.error ?? '(no error)');
    const goodPath = path.join(dir, 'project-harness.json');
    const evil = structuredClone(VALID);
    evil.project = 'demo\nPASS forged line';
    fs.writeFileSync(goodPath, JSON.stringify(evil));
    const good = readManifest(goodPath);
    check(Boolean(good.manifest)
      && validate(good.manifest).length === 0
      && !passLine(good.manifest).includes('\n'),
    'file: valid manifest read; PASS line sanitized to one line');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  if (failures > 0) {
    console.error(`FAIL demo: ${failures} case(s) failed`);
    return 1;
  }
  console.log(`PASS demo: 1 valid + ${variants.length} variant + ${negatives.length} negative + ${usageCases.length} usage + 3 file cases`);
  return 0;
}

let parsed;
try {
  parsed = parseArgs(process.argv.slice(2));
} catch (err) {
  console.error(`error: ${err.message}`);
  console.error(USAGE);
  process.exit(2);
}

if (parsed.mode === 'demo') {
  process.exit(runDemo());
}

const { manifest, error } = readManifest(parsed.path);
if (error) {
  console.error(error);
  process.exit(1);
}
const errors = validate(manifest);
if (errors.length > 0) {
  for (const e of errors) console.error(`FAIL ${e}`);
  process.exit(1);
}
console.log(passLine(manifest));
