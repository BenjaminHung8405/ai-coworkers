// scripts/correction-rules/CR-004-incident-log-gate.mjs
//
// CR-004 — incident-log gate presence + bounce simulation.
// Origin: aeroponics field-clock incident 2026-12-23/24 —
// repeated schedule republishes ran before any do-not-retry
// record existed; the incident file was created spontaneously
// on a feature branch and was stale the same day; no workflow
// step, template, preflight item, or QA/Reviewer check
// required it. Ben decision 2026-12-24 (gate 2, decision 16):
// hard incident gate. Gate: docs/gates/incident-log.md.
// Registry: docs/correction-rules/registry.md.
//
// Mode contract (same as CR-001..003 / the runner): --mode is
// explicit and required, schema|runtime, no default. --now
// <ISO 8601> is required in runtime mode and rejected (exit 2)
// in schema mode. Unknown/duplicate flags exit 2. Structural
// rule: runtime runs the same checks as schema.
//
// Checks (both modes): gate file sections/markers (trigger
// list, non-trigger lean path, leader owner, skeleton
// deadline, do-not-retry mandatory read, same-batch updates,
// closure evidence, hard bounce, worked example); workflow
// Incident gate section + link + bounce wording; preflight
// item 8 open incidents; task/handoff template Incident
// blocks; QA Not verified + Reviewer bounce lines;
// shared-context source-of-truth rows; README bullet.
// Plus the bounce simulation: a simulated triggered task
// missing its incident cite, cite status, Trigger Y reason,
// or do-not-retry read must bounce; the same task with cite
// (incl. status) + do-not-retry read must pass; a non-trigger
// task with a reason must pass, and one without must bounce.
// Exit 0 = pass, 1 = check failure
// (`CR-004: FAIL — ... <file>`), 2 = usage.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function usageError(message) {
  console.error(`CR-004: usage error — ${message}`);
  console.error('Usage: node scripts/correction-rules/CR-004-incident-log-gate.mjs --mode=schema');
  console.error('       node scripts/correction-rules/CR-004-incident-log-gate.mjs --mode=runtime --now <ISO 8601>');
  process.exit(2);
}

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
  console.log(`CR-004: FAIL — ${what} ${file}`);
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
requireMarkers('docs/gates/incident-log.md', [
  ['Trigger section', /^## Trigger$/m],
  ['Non-trigger lean path section', /^## Non-trigger lean path$/m],
  ['Home, owner, skeleton deadline section', /^## Home, owner, skeleton deadline$/m],
  ['Skeleton fields section', /^## Skeleton fields$/m],
  ['Do-not-retry section', /^## Do-not-retry — mandatory read$/m],
  ['Same-batch updates section', /^## Updates in the same batch$/m],
  ['Closure evidence section', /^## Closure evidence$/m],
  ['Bounce section', /^## Bounce — hard, not a minor$/m],
  ['Worked example section', /^## Worked example/m],
  ['field/user-visible failure trigger', /production, field, or user-visible failure/],
  ['integrity trigger', /data, dose, safety, or security integrity/],
  ['fake-success trigger', /fake success/],
  ['repeat-intervention trigger', /second intervention of the same class/],
  ['unverified-live trigger', /not yet deployed\/flashed, enabled, or\s+verified live/],
  ['operator-report trigger', /operator reports the system not behaving/],
  ['retroactive trigger on repeat', /triggers retroactively before the next attempt/],
  ['non-trigger one-line reason', /`Trigger: N` plus a one-line reason/],
  ['default incident home', /\.agent\/incidents\/<date>-<slug>\.md/],
  ['leader owner', /Owner: the leader/],
  ['never stranded on feature branch', /never stranded\s+unpushed on a feature branch/],
  ['skeleton within 30 minutes', /within 30 minutes of the trigger/],
  ['before second same-class intervention', /before the second same-class\s+intervention/],
  ['emergency stop-harm exception', /emergency\s+action to stop harm may precede the skeleton/],
  ['status vocabulary', /`OPEN` \/ `MITIGATED` \/ `CLOSED`/],
  ['do-not-retry cite read', /do-not-retry read: Y/],
  ['repeat needs new evidence + leader approval', /new evidence plus leader\s+approval recorded/],
  ['four states separate', /Merged,\s+deployed-or-flashed, enabled, and verified-in-production\s+are four separate states/],
  ['stale incident is a bounce', /stale against\s+the batch that changed the state is a bounce/],
  ['closure evidence matching claim', /closure evidence matching\s+the claim in production\/field/],
  ['publish/badge/preview not evidence', /publish, badge, or preview is not evidence/],
  ['leader blocks repeat dispatch', /Leader blocks dispatch of a repeat intervention/],
  ['QA Not verified bounce', /QA marks\s+Not verified and the Reviewer bounces/],
  ['green tests do not override', /Green tests do not override/],
]);

// Workflow: lean pointer section + closure.
requireMarkers('docs/workflow.md', [
  ['Incident gate section', /^## Incident gate/m],
  ['link to gates/incident-log.md', /\(gates\/incident-log\.md\)/],
  ['skeleton deadline wording', /leader skeleton ≤30m before 2nd same-class/],
  ['cite + do-not-retry wording', /cite\+do-not-retry read in brief/],
  ['QA/Reviewer bounce wording', /QA Not verified, Reviewer bounce/],
  ['non-trigger lean wording', /N\+reason: lean/],
  ['closure incident update', /incident updated if triggered/],
]);

// Preflight item 8: open incidents.
requireMarkers('docs/gates/preflight.md', [
  ['item 8 open incidents', /^8\. \*\*Open incidents\*\*/m],
  ['link to incident-log gate', /\(incident-log\.md\)/],
  ['OPEN/MITIGATED listed', /`OPEN`\/`MITIGATED` incident listed/],
  ['do-not-retry read cited', /do-not-retry read/],
  ['missing home SETUP gap', /Missing home = SETUP gap/],
  ['blocks repeat intervention dispatch', /blocks\s+dispatch of any repeat intervention/],
]);

// Templates: Incident blocks.
requireMarkers('templates/task.md', [
  ['Incident block', /^## Incident \(docs\/gates\/incident-log\.md\)$/m],
  ['trigger field', /Trigger: Y\/N\+reason:/],
  ['cite field', /Cite path\+status \(Y\):/],
  ['do-not-retry read field', /do-not-retry read: Y\/N/],
  ['preflight incidents field', /harness: \| incidents:/],
]);
requireMarkers('templates/handoff.md', [
  ['Incident block', /^## Incident \(docs\/gates\/incident-log\.md\)$/m],
  ['trigger field', /Trigger: Y\/N\+reason:/],
  ['cite+status field', /Cite\+status:/],
  ['do-not-retry read field', /do-not-retry read: Y\/N/],
  ['same-batch update field', /Updated same batch: Y\/N\+why \(stale = bounce\)/],
]);

// Role cards: hard bounce.
requireMarkers('docs/roles/qa.md', [
  ['incident Not verified line', /Incident trigger w\/o cite\+do-not-retry read/],
  ['link to incident-log gate', /\(\.\.\/gates\/incident-log\.md\)/],
]);
requireMarkers('docs/roles/reviewer.md', [
  ['incident bounce line', /Incident trigger\s+w\/o cite\+do-not-retry read/],
  ['bounce however green CI', /bounce, however green CI/],
  ['link to incident-log gate', /\(\.\.\/gates\/incident-log\.md\)/],
]);

// Shared-context source-of-truth rows.
requireMarkers('docs/gates/shared-context.md', [
  ['gate row', /\| `docs\/gates\/incident-log\.md` \|/],
  ['project incident row', /\| `<project>\/\.agent\/incidents\/\*\.md`/],
  ['leader-only writer', /Leader only; workers supply evidence/],
]);

// README: rules bullet pointer.
requireMarkers('README.md', [
  ['link to docs/gates/incident-log.md', /\(docs\/gates\/incident-log\.md\)/],
  ['incident gate wording', /Incident gate: trigger ⇒ leader skeleton ≤30m/],
]);

// --- Bounce simulation (worked example in the gate) ---
// Parses a task Incident block in the template's shape and
// returns the bounce reason, or null when the task proceeds.
function incidentBounce(taskText) {
  const block = taskText.split(/^## Incident.*$/m)[1];
  if (block === undefined) return 'missing Incident block';
  const line = block.split('\n').find((l) => /Trigger:/.test(l));
  if (line === undefined) return 'missing Trigger field';
  const trigger = /Trigger:\s*([YN])\b(.*)/.exec(line);
  if (trigger === null) return 'Trigger not Y/N';
  const [, yn, rest] = trigger;
  if (yn === 'N') {
    const reason = rest.replace(/^\+reason:/, '').split('|')[0].trim();
    return reason === '' ? 'Trigger N without reason' : null;
  }
  const yReason = /^\s*\+reason:\s*([^|]*)/.exec(rest);
  if (yReason === null || yReason[1].trim() === '') {
    return 'Trigger Y without reason';
  }
  const cite = /Cite path\+status \(Y\):\s*([^|]*)/.exec(line);
  const citeText = cite === null ? '' : cite[1].trim();
  if (citeText === '' || /^(path|_|-+)$/i.test(citeText)) {
    return 'triggered task missing incident cite';
  }
  if (!/\b(OPEN|MITIGATED|CLOSED)\b/.test(citeText)) {
    return 'triggered task cite missing status OPEN/MITIGATED/CLOSED';
  }
  if (!/do-not-retry read:\s*Y\b/.test(line)) {
    return 'triggered task missing do-not-retry read';
  }
  return null;
}

const sim = (incidentLine) =>
  `# Task\n\nGoal: republish the schedule sequence again; gateway still 0 doses.\n\n## Incident (docs/gates/incident-log.md)\n\n- ${incidentLine}\n`;
const cases = [
  ['triggered, cite missing => bounce',
    sim('Trigger: Y+reason: field failure, repeat intervention | Cite path+status (Y): | do-not-retry read: N'),
    true],
  ['triggered, cite present, do-not-retry unread => bounce',
    sim('Trigger: Y+reason: field failure, repeat intervention | Cite path+status (Y): .agent/incidents/2026-12-23-24-field-clock.md OPEN | do-not-retry read: N'),
    true],
  ['triggered, cite + do-not-retry read => proceeds',
    sim('Trigger: Y+reason: field failure, repeat intervention | Cite path+status (Y): .agent/incidents/2026-12-23-24-field-clock.md OPEN | do-not-retry read: Y'),
    false],
  ['non-trigger with reason => proceeds, no incident file',
    sim('Trigger: N+reason: docs typo, no production impact, single fix | Cite path+status (Y): | do-not-retry read: N'),
    false],
  ['non-trigger without reason => bounce',
    sim('Trigger: N+reason: | Cite path+status (Y): | do-not-retry read: N'),
    true],
  ['triggered, cite without status => bounce',
    sim('Trigger: Y+reason: field failure, repeat intervention | Cite path+status (Y): .agent/incidents/2026-12-23-24-field-clock.md | do-not-retry read: Y'),
    true],
  ['triggered, Trigger Y without reason => bounce',
    sim('Trigger: Y+reason: | Cite path+status (Y): .agent/incidents/2026-12-23-24-field-clock.md OPEN | do-not-retry read: Y'),
    true],
  ['missing Incident block => bounce',
    '# Task\n\nGoal: republish the schedule sequence again.\n',
    true],
];
for (const [label, text, expectBounce] of cases) {
  const verdict = incidentBounce(text);
  if ((verdict !== null) !== expectBounce) {
    fail(`simulation "${label}" gave ${verdict === null ? 'proceeds' : `bounce (${verdict})`} in`,
      'scripts/correction-rules/CR-004-incident-log-gate.mjs');
  }
}

process.exit(failures > 0 ? 1 : 0);
