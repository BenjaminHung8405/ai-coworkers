// scripts/correction-rules/CR-001-stale-checkpoint.mjs
//
// CR-001 — stale-checkpoint check (first correction rule).
// Origin: 2026-12-12 silent-coordinator incident — the
// coordinator sat silent/stuck for 102 minutes during the
// rebuild Discovery and nobody knew until Ben asked
// (spec docs/tasks/discovery-rebuild.md section 4.8,
// correction record; pain 11). Registry:
// docs/correction-rules/registry.md.
//
// One script, two callers (plan section 3 RB-5 contract):
//   CI (schema mode, via the runner):
//     node scripts/check-correction-rules.mjs --mode=schema
//   Watchdog (runtime mode, direct, never via the runner):
//     node scripts/correction-rules/CR-001-stale-checkpoint.mjs --mode=runtime --now <poll time>
// The watchdog is a Muse scheduled job polling every
// 5 minutes against a fetched tree; it alerts the
// orchestrator on breach and the leader marks the row
// `stale` (single board writer). This script never writes.
//
// Mode contract: --mode=schema|runtime is explicit and
// required; there is no default. Missing/unknown mode, any
// unknown flag, or a duplicate flag exits 2. --now <ISO 8601>
// is required in runtime mode and rejected (exit 2) in
// schema mode, so a schema run can never silently become a
// staleness run. Exit 0 = pass, 1 = check failure, 2 = usage.
//
// Numbers (Ben, spec section 10 Q14): heartbeat 15 min,
// watchdog poll 5 min, silence threshold 20 min, nudge
// deadline +10 min, takeover 30 min, late-milestone
// trigger +10 min. This script enforces the 20-minute
// silence threshold; the rest of the ladder is the
// watchdog/leader mechanism around it.
//
// Schema mode checks structure only and never compares a
// timestamp against a clock, so an aged but well-formed
// board passes normal CI between pushes:
//   - board schema: docs/status.md "Now" table carries
//     Task, Owner, State, Last activity, Next milestone,
//     and Checkpoint columns;
//   - template schema: templates/task.md carries a
//     Checkpoint section with Record path and Milestones;
//   - every Now row carries task id (Task), owner, state
//     (running/stale/escalated/blocked), last-activity
//     (present and parseable, with timezone), next
//     milestone, and a checkpoint pointer to an existing
//     file in the tree;
//   - the checkpoint record each row points at carries
//     task id, owner, state, last-activity (present and
//     parseable), next milestone, and checkpoint pointer
//     fields in its "Now" Field/Value table;
//   - a declared long run, when present, is well-formed
//     (see below) and its declaration precedes the silence:
//     declared-at must not be after the checkpoint record's
//     last-activity timestamp. A declaration recorded after
//     the silence began does not excuse it.
//
// Runtime mode checks everything schema mode checks, plus
// staleness against --now: for each running row, silence
// over 20 minutes in either the board row or its checkpoint
// record fails, naming the task and the silence duration.
// A declared long run extends the deadline to its declared
// ETA + 10 minutes, capped at declared-at + 60 minutes
// without an interim checkpoint. Declaration format, as a
// checkpoint "Now" field:
//   | Declared long run | declared <timestamp>; eta <timestamp>; <reason> |
// (`until <timestamp>` is accepted instead of `eta`, meaning
// ETA + 10 already applied.) Timestamps are ISO 8601 with
// timezone, or the board form `YYYY-MM-DD HH:MM +07`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SILENCE_LIMIT_MIN = 20;
const FUTURE_SKEW_MIN = 2;
const STATES = ['running', 'stale', 'escalated', 'blocked'];

function usageError(message) {
  console.error(`CR-001: usage error — ${message}`);
  console.error('Usage: node scripts/correction-rules/CR-001-stale-checkpoint.mjs --mode=schema');
  console.error('       node scripts/correction-rules/CR-001-stale-checkpoint.mjs --mode=runtime --now <ISO 8601>');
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
  let nowDate = null;
  if (now !== null) {
    nowDate = parseTimestamp(now);
    if (!nowDate) usageError(`--now is not a parseable ISO 8601 timestamp with timezone: ${now}`);
  }
  return { mode, nowDate };
}

// --- timestamps ---
// Accepts ISO 8601 with timezone and the board form
// `YYYY-MM-DD HH:MM[:SS] +07[:00]`. A timezone is mandatory:
// a naive timestamp cannot be compared against a poll clock.
const TS_RE = /(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?\s*(Z|[+-]\d{2}(?::?\d{2})?)/;

function parseTimestamp(text) {
  if (typeof text !== 'string') return null;
  const m = text.match(TS_RE);
  if (!m) return null;
  const [, y, mo, d, h, mi, s, tz] = m;
  const year = +y; const month = +mo; const day = +d;
  const hour = +h; const minute = +mi; const second = s ? +s : 0;
  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return null;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < 1 || day > daysInMonth) return null;
  let offset = tz;
  if (tz !== 'Z' && tz.length === 3) offset = `${tz}:00`;
  else if (tz !== 'Z' && !tz.includes(':')) offset = `${tz.slice(0, 3)}:${tz.slice(3)}`;
  if (tz !== 'Z') {
    const offHour = +offset.slice(1, 3);
    const offMinute = +offset.slice(4, 6);
    if (offHour > 14 || offMinute > 59) return null;
  }
  const iso = `${y}-${mo}-${d}T${h}:${mi}:${s || '00'}${offset}`;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatMinutes(min) {
  return Number.isInteger(min) ? `${min}` : min.toFixed(1);
}

// --- markdown table helpers ---
function splitRow(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|')) return null;
  const body = trimmed.endsWith('|') ? trimmed.slice(1, -1) : trimmed.slice(1);
  return body.split('|').map((cell) => cell.trim());
}

function isSeparatorRow(cells) {
  return cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

// Lines of the `## <heading>` section, with 1-based line numbers.
function sectionLines(text, heading) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim().toLowerCase() === `## ${heading}`.toLowerCase());
  if (start === -1) return null;
  const out = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^##\s/.test(lines[i])) break;
    out.push({ line: lines[i], number: i + 1 });
  }
  return out;
}

// First table in a section: { header: [names], rows: [{cells, number}] }
function firstTable(section) {
  let header = null;
  const rows = [];
  for (const { line, number } of section) {
    const cells = splitRow(line);
    if (!cells) {
      if (header) break;
      continue;
    }
    if (!header) {
      header = cells;
      continue;
    }
    if (isSeparatorRow(cells)) continue;
    rows.push({ cells, number });
  }
  return header ? { header, rows } : null;
}

function isPlaceholder(value) {
  if (value === undefined || value === null) return true;
  const v = value.replace(/`/g, '').trim().toLowerCase();
  return v === '' || v === '-' || v === '—' || v === 'none' || v === 'tbd'
    || v === 'n/a' || v.includes('___');
}

// --- check ---
const { mode, nowDate } = parseArgs(process.argv.slice(2));
const failures = [];
function fail(message) {
  failures.push(message);
}

function readRepoFile(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, 'utf-8');
}

// Template schema fields must exist.
const template = readRepoFile('templates/task.md');
if (template === null) {
  fail('template missing: templates/task.md');
} else {
  for (const needle of ['## Checkpoint', 'Record path', 'Milestones']) {
    if (!template.includes(needle)) {
      fail(`template schema field missing: "${needle}" in templates/task.md`);
    }
  }
}

// Board schema + Now rows.
const board = readRepoFile('docs/status.md');
let runningCount = 0;
if (board === null) {
  fail('status board missing: docs/status.md');
} else {
  const section = sectionLines(board, 'Now');
  if (!section) {
    fail('status board has no "## Now" section: docs/status.md');
  } else {
    const table = firstTable(section);
    if (!table) {
      fail('status board Now section has no table: docs/status.md');
    } else {
      const header = table.header.map((h) => h.toLowerCase());
      const col = {};
      const required = [
        ['task', (h) => h === 'task'],
        ['owner', (h) => h === 'owner'],
        ['state', (h) => h === 'state'],
        ['lastActivity', (h) => h.startsWith('last activity')],
        ['nextMilestone', (h) => h.startsWith('next milestone')],
        ['checkpoint', (h) => h.startsWith('checkpoint')],
      ];
      for (const [key, match] of required) {
        col[key] = header.findIndex(match);
        if (col[key] === -1) fail(`board schema column missing: ${key} in docs/status.md Now table`);
      }
      if (Object.values(col).every((i) => i !== -1)) {
        for (const row of table.rows) {
          checkRow(row, col);
        }
      }
    }
  }
}

function checkRow(row, col) {
  const get = (key) => row.cells[col[key]] ?? '';
  const task = get('task').replace(/`/g, '').trim();
  const label = task || `(unnamed row, docs/status.md:${row.number})`;
  const state = get('state').replace(/`/g, '').trim().toLowerCase();

  if (isPlaceholder(task)) fail(`running row missing task id (docs/status.md:${row.number})`);
  if (isPlaceholder(get('owner'))) fail(`${label}: missing owner (docs/status.md:${row.number})`);
  if (!STATES.includes(state)) {
    fail(`${label}: state "${get('state')}" is not one of ${STATES.join('/')} (docs/status.md:${row.number})`);
  }
  const boardLastRaw = get('lastActivity');
  const boardLast = isPlaceholder(boardLastRaw) ? null : parseTimestamp(boardLastRaw);
  if (!boardLast) {
    fail(`${label}: last-activity missing or unparseable: "${boardLastRaw}" (docs/status.md:${row.number})`);
  }
  if (isPlaceholder(get('nextMilestone'))) {
    fail(`${label}: missing next milestone (docs/status.md:${row.number})`);
  }
  const pointerRaw = get('checkpoint');
  if (isPlaceholder(pointerRaw)) {
    fail(`${label}: missing checkpoint pointer (docs/status.md:${row.number})`);
    return;
  }
  const backtick = pointerRaw.match(/`([^`]+)`/);
  const pointer = (backtick ? backtick[1] : pointerRaw.split(/\s+/)[0]).trim();
  const pointerAbs = path.resolve(ROOT, pointer);
  if (!pointerAbs.startsWith(ROOT + path.sep) || !fs.existsSync(pointerAbs)) {
    fail(`${label}: checkpoint pointer does not resolve to a file in the tree: "${pointer}" (docs/status.md:${row.number})`);
    return;
  }

  // Checkpoint record schema.
  const record = fs.readFileSync(pointerAbs, 'utf-8');
  const recordSection = sectionLines(record, 'Now');
  const fields = {};
  if (!recordSection) {
    fail(`${label}: checkpoint record has no "## Now" section: ${pointer}`);
    return;
  }
  const recordTable = firstTable(recordSection);
  if (!recordTable) {
    fail(`${label}: checkpoint record Now section has no Field/Value table: ${pointer}`);
    return;
  }
  for (const r of recordTable.rows) {
    if (r.cells.length >= 2) fields[r.cells[0].trim().toLowerCase()] = r.cells[1];
  }
  const field = (aliases) => {
    for (const alias of aliases) {
      if (fields[alias] !== undefined) return fields[alias];
    }
    const key = Object.keys(fields).find((k) => aliases.some((a) => k.startsWith(a)));
    return key ? fields[key] : undefined;
  };

  if (isPlaceholder(field(['task id', 'task']))) fail(`${label}: checkpoint record missing task id field: ${pointer}`);
  if (isPlaceholder(field(['owner']))) fail(`${label}: checkpoint record missing owner field: ${pointer}`);
  const recordState = (field(['state']) || '').replace(/`/g, '').trim().toLowerCase();
  if (!STATES.includes(recordState)) {
    fail(`${label}: checkpoint record state missing or not one of ${STATES.join('/')}: ${pointer}`);
  }
  const recordLastRaw = field(['last activity', 'timestamp']);
  const recordLast = isPlaceholder(recordLastRaw) ? null : parseTimestamp(recordLastRaw || '');
  if (!recordLast) {
    fail(`${label}: checkpoint record last-activity missing or unparseable: "${recordLastRaw ?? ''}" (${pointer})`);
  }
  if (isPlaceholder(field(['next milestone']))) {
    fail(`${label}: checkpoint record missing next milestone field: ${pointer}`);
  }
  if (isPlaceholder(field(['checkpoint pointer', 'checkpoint', 'record path']))) {
    fail(`${label}: checkpoint record missing checkpoint pointer field: ${pointer}`);
  }

  // Declared long run: schema well-formedness in both modes.
  let extensionDeadline = null;
  const declaredRaw = field(['declared long run', 'declared long-running']);
  if (declaredRaw !== undefined && !isPlaceholder(declaredRaw)) {
    const segments = declaredRaw.split(';').map((s) => s.trim());
    const declaredSeg = segments.find((s) => /^declared\b/i.test(s));
    const etaSeg = segments.find((s) => /^eta\b/i.test(s));
    const untilSeg = segments.find((s) => /^until\b/i.test(s));
    const declaredAt = declaredSeg ? parseTimestamp(declaredSeg) : null;
    const eta = etaSeg ? parseTimestamp(etaSeg) : null;
    const until = untilSeg ? parseTimestamp(untilSeg) : null;
    if (!declaredAt || (!eta && !until)) {
      fail(`${label}: declared long run unparseable (want "declared <timestamp>; eta <timestamp>"): "${declaredRaw}" (${pointer})`);
    } else {
      const rawDeadline = eta ? eta.getTime() + 10 * 60000 : until.getTime();
      if (rawDeadline <= declaredAt.getTime()) {
        fail(`${label}: declared long run deadline is not after its declaration: "${declaredRaw}" (${pointer})`);
      } else {
        // Cap: 60 minutes from declaration without an interim checkpoint.
        extensionDeadline = new Date(Math.min(rawDeadline, declaredAt.getTime() + 60 * 60000));
      }
      // Declaration must precede the silence, not excuse it after:
      // it is recorded in a checkpoint update, so it cannot be
      // timestamped after the record's last activity.
      if (recordLast && declaredAt.getTime() > recordLast.getTime()) {
        fail(`${label}: declared long run declared at ${declaredSeg.replace(/^declared\s*/i, '')} after checkpoint last activity — declaration must precede the silence (${pointer})`);
        extensionDeadline = null;
      }
    }
  }

  if (state !== 'running') return;
  runningCount += 1;
  if (mode !== 'runtime') return;

  // Runtime staleness: board row and checkpoint record each count;
  // a fresh checkpoint does not excuse a stale board row, and a
  // fresh board row does not excuse a stale checkpoint.
  const sources = [
    ['board row', boardLast, `docs/status.md:${row.number}`],
    ['checkpoint record', recordLast, pointer],
  ];
  for (const [source, last, where] of sources) {
    if (!last) continue; // already failed schema above
    const silenceMin = (nowDate.getTime() - last.getTime()) / 60000;
    if (silenceMin < -FUTURE_SKEW_MIN) {
      fail(`${label}: ${source} last activity is ${formatMinutes(-silenceMin)} min in the future relative to --now (${where})`);
    } else if (silenceMin > SILENCE_LIMIT_MIN) {
      if (extensionDeadline && nowDate.getTime() <= extensionDeadline.getTime()) {
        continue; // declared long run honoured
      }
      const extensionNote = extensionDeadline
        ? `; declared-long-run extension expired ${extensionDeadline.toISOString()}`
        : '';
      fail(`${label}: silence ${formatMinutes(silenceMin)} min exceeds ${SILENCE_LIMIT_MIN} min threshold (${source} last activity ${last.toISOString()}, ${where})${extensionNote}`);
    }
  }
}

if (failures.length > 0) {
  for (const message of failures) console.log(`CR-001: FAIL — ${message}`);
  process.exit(1);
}
console.log(`CR-001: PASS (mode=${mode}, ${runningCount} running row(s) checked)`);
process.exit(0);
