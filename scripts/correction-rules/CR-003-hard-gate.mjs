// scripts/correction-rules/CR-003-hard-gate.mjs
//
// CR-003 — hard-gate presence check.
// Origin: Ben decision 2026-12-18 09:50 — code/IT task
// opened without Step 0 preflight + brief per the
// ai-coworkers workflow means the leader blocks Coder
// dispatch; quick one-line ops exception clearly defined
// + logged; big work still #1 spec freeze + #2 plan;
// fuel off-limits unchanged. Gate: docs/gates/hard-gate.md.
// Registry: docs/correction-rules/registry.md.
//
// Mode contract (same as CR-001/CR-002 / the runner):
// --mode is explicit and required, schema|runtime, no
// default. --now <ISO 8601> is required in runtime mode
// and rejected (exit 2) in schema mode. Unknown/duplicate
// flags exit 2. This rule is structural: runtime mode
// runs the same checks as schema (it accepts --now and
// ignores it), so the runner can forward its arguments
// unchanged.
//
// Checks (both modes): the gate file exists with Trigger,
// Rule, One-line ops exception, Logging, and Approvals
// sections plus the load-bearing markers (every code/IT
// task, no other bypass, leader blocks Coder dispatch,
// brief per templates/task.md incl. research-first
// checklist (or explicit N/A + reason where the
// research-first gate allows) + lane/roles/approvals,
// no silent/general waiver with the harness-gap waiver
// named as preflight item 7 only (expiry <=30 days,
// never waives Step 0/brief), QA Not verified /
// Reviewer bounce, exception every-condition bounds
// incl. no landed repo change / no working-tree, index,
// or commit change (no pre-task edit laundering) /
// committed change = open task, fast lane included /
// denylist+fuel bullet / no compound
// commands or scripts / no git push or gh pr merge /
// auth-billing-data-network-external-behaviour excluded,
// uncertainty/growth ends exception, single log home in
// status One-line ops log with leader appending when
// the op runs, result right after, checkpoint never
// substitutes, dirty-tree line counts as logged and
// rides the next leader commit / same-session board-
// maintenance commit+push (neither Coder dispatch nor
// a second exception), no-log-no-exception, #1/#2
// unchanged, fuel off-limits); workflow links the gate
// and states the block rule + logged one-line ops
// exception; templates/task.md Ready heading excepts
// the hard gate, its checklist carries the hard-gate
// line, and Input keeps
// files/links/IDs; status carries the One-line ops log
// section; README rules bullet points at the gate.
// Exit 0 = pass, 1 = check failure
// (`CR-003: FAIL — ... <file>`), 2 = usage.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function usageError(message) {
  console.error(`CR-003: usage error — ${message}`);
  console.error('Usage: node scripts/correction-rules/CR-003-hard-gate.mjs --mode=schema');
  console.error('       node scripts/correction-rules/CR-003-hard-gate.mjs --mode=runtime --now <ISO 8601>');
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
  console.log(`CR-003: FAIL — ${what} ${file}`);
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
requireMarkers('docs/gates/hard-gate.md', [
  ['Trigger section', /^## Trigger$/m],
  ['Rule section', /^## Rule/m],
  ['One-line ops exception section', /^## One-line ops exception$/m],
  ['Logging section', /^## Logging$/m],
  ['Approvals section', /^## Approvals/m],
  ['every code/IT task trigger', /[Ee]very code\/IT task/],
  ['Step 0 preflight + brief precondition', /Step 0 preflight/],
  ['leader blocks Coder dispatch rule', /leader blocks Coder\s+dispatch/],
  ['no other bypass rule', /no other\s+bypass/],
  ['brief per templates/task.md', /templates\/task\.md/],
  ['brief incl. research-first checklist or N/A+reason, lane/roles/approvals', /incl\. research-first checklist\s+\(or explicit `N\/A` \+ reason where\s+\[research-first\.md\]\(research-first\.md\) allows it\),\s+lane\/roles\/approvals/],
  ['no silent waiver rule', /[Nn]o\s+silent waiver/],
  ['no general waiver rule', /no general waiver/],
  ['harness-gap waiver named', /harness-gap\s+waiver/],
  ['harness-gap waiver is preflight item 7', /item 7/],
  ['harness-gap waiver expiry ≤30 days', /expiry ≤30 days/],
  ['waiver never waives Step 0/brief', /never waives the Step 0 report\/citation or the brief/],
  ['QA Not verified rule', /Not verified/],
  ['Reviewer bounce rule', /Reviewer bounces/],
  ['exception every-condition bound', /every condition holds/],
  ['exception read-only bound', /a read-only check/],
  ['exception no landed repo change bound', /landing no change in repo/],
  ['committed change means open task', /committed file or code\s+change means open a task/],
  ['exception no working-tree/index/commit change', /no working-tree, index, or commit\s+change/],
  ['pre-task edit laundering barred', /pre-task\s+edit cannot be laundered/],
  ['fast lane included', /fast lane included/],
  ['denylist+fuel exception bullet', /- not denylist, not fuel/],
  ['denylist/fuel never an exception', /never an exception/],
  ['exception single command bound', /a single command, one step/],
  ['compound commands/scripts excluded', /no compound commands or\s+scripts/],
  ['git push excluded', /no `git push`/],
  ['gh pr merge excluded', /no `gh pr merge`/],
  ['auth/billing/data/network/external-behaviour excluded', /auth\/billing\/data\/network\/external-behaviour/],
  ['exception no contract/schema bound', /no contract or schema change/],
  ['exception no production/deploy/flash bound', /no production, deploy, or flash/],
  ['exception no secret/credential bound', /no secret or credential/],
  ['exception no spending bound', /no spending/],
  ['uncertainty ends exception', /ends\s+the exception/],
  ['exception growth rule', /grows past one line or one\s+step/],
  ['single log home status ops log', /One-line ops log/],
  ['log owner leader appends', /only\s+writer\) appends one line/],
  ['log-line fields', /date, op, why exception,\s*\n?result/],
  ['no log no exception', /No log line, no\s+exception/],
  ['checkpoint never substitutes', /never\s+substitutes for it/],
  ['result right after', /result filled into the same line right after/],
  ['log line appended when op runs', /appended to the status board when the\s+op runs/],
  ['dirty-tree line counts as logged', /dirty-tree line counts as logged/],
  ['log line rides next leader commit', /ride the next leader commit/],
  ['same-session board-maintenance commit', /no\s+commit lands within the same session/],
  ['log landing board-maintenance commit/push', /maintenance commit\/push of the log line/],
  ['log landing neither dispatch nor second exception', /neither\s+Coder dispatch nor a second exception/],
  ['big work #1/#2 unchanged', /#1 spec freeze and #2 plan/],
  ['fuel off-limits rule', /fuel (is|remains) off-limits/i],
]);

// Workflow: links the gate; states block rule + exception.
requireMarkers('docs/workflow.md', [
  ['Hard gate section', /^## Hard gate/m],
  ['link to gates/hard-gate.md', /\(gates\/hard-gate\.md\)/],
  ['leader blocks Coder dispatch wording', /leader blocks Coder dispatch/],
  ['no silent waiver wording', /no silent waiver/],
  ['logged one-line ops exception wording', /logged one-line ops exception only/],
]);

// Task template: Ready checklist hard-gate line.
requireMarkers('templates/task.md', [
  ['Ready heading hard gate excepted', /^## Ready \(waiver\+reason; hard gate excepted\)$/m],
  ['Ready hard-gate line', /- \[ \] Hard gate: Step 0\+brief or logged one-line exception/],
  ['Input files/links/IDs', /Input \(files\/links\/IDs\)/],
]);

// Status board: single exception-log home.
requireMarkers('docs/status.md', [
  ['One-line ops log section', /^## One-line ops log$/m],
  ['ops log no-log-no-exception', /No log line, no\s+exception/],
]);

// README: rules bullet pointer.
requireMarkers('README.md', [
  ['link to docs/gates/hard-gate.md', /\(docs\/gates\/hard-gate\.md\)/],
  ['hard-gate block wording', /no Step 0 preflight \+ brief, no Coder/],
]);

process.exit(failures > 0 ? 1 : 0);
