#!/usr/bin/env node
// Extract factory six metrics from docs/measurement.md rows.
// Usage: node scripts/extract-metrics.mjs [--file PATH]
//        node scripts/extract-metrics.mjs --demo
// Canonical token (schema: docs/measurement.md) wins; frozen
// legacy rows #1-#10 without one use the legacy fallback, and
// every row from #11 must carry a valid canonical token.
// Unavailable values are "unavailable:<reason>" strings,
// excluded from medians and
// counted separately. Unknown flags exit 2.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPES = new Set(['harness', 'feature', 'bugfix', 'docs',
  'design', 'research', 'ops', 'security']);
const LANES = new Set(['fast', 'standard', 'high-risk']);
const FAILURES = new Set(['pending-14d', 'none', 'revert',
  'hotfix', 'escaped']);
const NUMERIC = ['e2e_min', 'rework_min', 'fix_rounds',
  'batch_files', 'batch_add', 'batch_del', 'interventions',
  'review_wait_min'];
const INTEGER = new Set(['fix_rounds', 'qa_blocks', 'batch_files',
  'batch_add', 'batch_del', 'interventions', 'verify_dispatches',
  'verify_tokens']);
// Rows #11-#19: six-metric token. From row #20 (Karpathy loop 1,
// Ben 2026-12-23) the token also carries qa_blocks +
// gate_reminder; schema is enforced by row ordinal.
const KEYS_OLD = ['type', 'lane', 'e2e_min', 'failure',
  'rework_min', 'fix_rounds', 'batch_files', 'batch_add',
  'batch_del', 'interventions', 'review_wait_min', 'cost'];
const KEYS_NEW = ['type', 'lane', 'e2e_min', 'failure',
  'rework_min', 'fix_rounds', 'qa_blocks', 'gate_reminder',
  'batch_files', 'batch_add', 'batch_del', 'interventions',
  'review_wait_min', 'cost'];
const GATE_REMINDERS = new Set(['yes', 'no']);
// Verification pilot fields (spec section 9, slice 1):
// optional trailing group after cost, all-or-none, fixed
// order. Only pilot-unit rows carry them; other rows omit
// the whole group. Enums are the spec's exact values.
const PILOT_KEYS = ['verify_artefact', 'driver_declared',
  'verify_min', 'verify_dispatches', 'verify_tokens',
  'driver_maintenance_min', 'verdict_changed', 'feature_map'];
const PILOT_ENUMS = {
  verify_artefact: new Set(['none', 'before-after-screenshot',
    'before-after-state', 'before-after-both', 'after-only']),
  driver_declared: new Set(['yes', 'no']),
  verdict_changed: new Set(['yes', 'no']),
  feature_map: new Set(['row-added', 'row-updated', 'stale-caught',
    'stale-clean-check', 'none-with-reason']),
};
const UNAVAILABLE = /^unavailable:([a-z0-9][a-z0-9-]*)$/;

const POSITIVE = new Set(['e2e_min', 'batch_files']);

function parseNumeric(key, value) {
  if (UNAVAILABLE.test(value)) return value;
  const shape = INTEGER.has(key) ? /^\d+$/ : /^\d+(\.\d+)?$/;
  if (!shape.test(value)) {
    throw new Error(`${key} must be ` +
      `${INTEGER.has(key) ? 'a non-negative integer' : 'non-negative'} ` +
      `or unavailable:<reason>, got ${value}`);
  }
  const n = Number(value);
  if (POSITIVE.has(key) && n <= 0) {
    throw new Error(`${key} must be > 0 or ` +
      `unavailable:<reason>, got ${value}`);
  }
  return n;
}

function parseCost(value) {
  if (UNAVAILABLE.test(value)) return value;
  const m = value.match(/^(\d+(?:\.\d+)?)([A-Z]{3})$/);
  if (!m) {
    throw new Error('cost must be <amount><currency> or ' +
      `unavailable:<reason>, got ${value}`);
  }
  const amount = Number(m[1]);
  if (amount <= 0) {
    throw new Error('cost must be > 0 or ' +
      `unavailable:<reason>, got ${value}`);
  }
  return { amount, currency: m[2] };
}

// Parse one canonical "metrics: k=v k=v ..." token string.
export function parseToken(token, ordinal = 20) {
  const KEYS = ordinal >= 20 ? KEYS_NEW : KEYS_OLD;
  // Strict canonical form: exact prefix, single spaces, keys in
  // schema order. Near-miss tokens fail; they never fall back.
  const shape = /^metrics: [a-z][a-z0-9_]*=[^\s|]+( [a-z][a-z0-9_]*=[^\s|]+)*$/;
  if (!shape.test(token)) {
    throw new Error(`malformed canonical metrics token: ${token}`);
  }
  const fields = {};
  const order = [];
  for (const part of token.slice('metrics: '.length).split(' ')) {
    order.push(part.slice(0, part.indexOf('=')));
    const eq = part.indexOf('=');
    if (eq <= 0 || eq === part.length - 1) {
      throw new Error(`malformed metrics token part: ${part}`);
    }
    const key = part.slice(0, eq);
    if (!KEYS.includes(key) && !PILOT_KEYS.includes(key)) {
      throw new Error(`unknown metrics key: ${key}`);
    }
    if (key in fields) throw new Error(`duplicate metrics key: ${key}`);
    fields[key] = part.slice(eq + 1);
  }
  for (const key of KEYS) {
    if (!(key in fields)) throw new Error(`metrics missing ${key}`);
  }
  const pilotPresent = PILOT_KEYS.filter((k) => k in fields);
  if (pilotPresent.length > 0 && pilotPresent.length < PILOT_KEYS.length) {
    throw new Error('pilot metrics group is all-or-none, missing ' +
      PILOT_KEYS.filter((k) => !(k in fields)).join(' '));
  }
  const expectedOrder = pilotPresent.length > 0
    ? [...KEYS, ...PILOT_KEYS] : KEYS;
  if (order.join(' ') !== expectedOrder.join(' ')) {
    throw new Error('metrics keys out of canonical order: ' +
      order.join(' '));
  }
  if (!TYPES.has(fields.type)) {
    throw new Error(`invalid type: ${fields.type}`);
  }
  if (!LANES.has(fields.lane)) {
    throw new Error(`invalid lane: ${fields.lane}`);
  }
  if (!FAILURES.has(fields.failure)) {
    throw new Error(`invalid failure: ${fields.failure}`);
  }
  const out = { type: fields.type, lane: fields.lane,
    failure: fields.failure, cost: parseCost(fields.cost),
    qa_blocks: unavailable('pre-loop1-not-recorded'),
    gate_reminder: unavailable('pre-loop1-not-recorded') };
  for (const key of NUMERIC) out[key] = parseNumeric(key, fields[key]);
  if (ordinal >= 20) {
    out.qa_blocks = parseNumeric('qa_blocks', fields.qa_blocks);
    if (!GATE_REMINDERS.has(fields.gate_reminder)) {
      throw new Error('gate_reminder must be yes or no, got ' +
        fields.gate_reminder);
    }
    out.gate_reminder = fields.gate_reminder;
  }
  if (pilotPresent.length > 0) {
    for (const [key, allowed] of Object.entries(PILOT_ENUMS)) {
      if (!allowed.has(fields[key])) {
        throw new Error(`${key} must be one of ` +
          `${[...allowed].join('/')}, got ${fields[key]}`);
      }
      out[key] = fields[key];
    }
    for (const key of ['verify_min', 'verify_dispatches',
      'verify_tokens', 'driver_maintenance_min']) {
      out[key] = parseNumeric(key, fields[key]);
    }
  }
  return out;
}

const unavailable = (reason) => `unavailable:${reason}`;

// Legacy fallback from the pre-token row cells (schema order in
// docs/measurement.md): derive only what the row states.
function legacyMetrics(cells, line) {
  const wall = cells[10] ?? '';
  const ci = cells[7] ?? '';
  const escaped = cells[9] ?? '';
  const out = {
    type: unavailable('legacy-not-recorded'),
    lane: unavailable('legacy-not-recorded'),
    e2e_min: unavailable('legacy-not-recorded'),
    failure: unavailable('legacy-not-recorded'),
    rework_min: unavailable('legacy-not-recorded'),
    fix_rounds: unavailable('legacy-not-recorded'),
    batch_files: unavailable('legacy-not-recorded'),
    batch_add: unavailable('legacy-not-recorded'),
    batch_del: unavailable('legacy-not-recorded'),
    interventions: unavailable('legacy-not-recorded'),
    review_wait_min: unavailable('legacy-not-recorded'),
    cost: unavailable('legacy-no-usage-report'),
    qa_blocks: unavailable('legacy-not-recorded'),
    gate_reminder: unavailable('legacy-not-recorded'),
  };
  const compound = wall.match(
    /(\d+(?:\.\d+)?)\s*h\s*(\d+(?:\.\d+)?)\s*min\b/);
  const dur = wall.match(/~?\s*(\d+(?:\.\d+)?)\s*(min|h)\b/);
  if (compound) {
    out.e2e_min = Number(compound[1]) * 60 + Number(compound[2]);
  } else if (dur) {
    out.e2e_min = Number(dur[1]) * (dur[2] === 'h' ? 60 : 1);
  }
  const fix = ci.match(/(\d+)\s+fix rounds?\b/);
  if (fix) out.fix_rounds = Number(fix[1]);
  const batch = line.match(
    /(?:batch|diff)\s+(\d+)\s+files?\s+\+(\d+)\/-(\d+)/);
  if (batch) {
    out.batch_files = Number(batch[1]);
    out.batch_add = Number(batch[2]);
    out.batch_del = Number(batch[3]);
  }
  // Anchored leading value wins; negated mentions ("no hotfix",
  // "neither revert nor hotfix") never classify a row.
  const esc = escaped.trim().toLowerCase();
  const lead = esc.match(/^(pending-14d|none|revert|hotfix|escaped)\b/);
  if (lead) {
    out.failure = lead[1];
  } else {
    const positive = esc
      .replace(new RegExp('\\bneither\\s+(?:pending-14d|none|revert|' +
        'hotfix|escaped)\\s+nor\\s+(?:pending-14d|none|revert|' +
        'hotfix|escaped)\\b', 'g'), ' ')
      .replace(new RegExp('\\b(?:no|not|never|without|non)[\\s-]+' +
        '(?:a\\s+)?' +
        '(?:pending-14d|none|revert|hotfix|escaped)\\b', 'g'), ' ');
    for (const f of ['revert', 'hotfix', 'escaped', 'pending-14d',
      'none']) {
      if (new RegExp(`\\b${f}\\b`).test(positive)) {
        out.failure = f;
        break;
      }
    }
  }
  const explicit = (re) => {
    const m = line.match(re);
    return m ? Number(m[1]) : null;
  };
  const interventions = explicit(/\binterventions[:=]\s*(\d+)/);
  if (interventions !== null) out.interventions = interventions;
  const wait = explicit(/\breview_wait(?:_min)?[:=]\s*(\d+(?:\.\d+)?)/);
  if (wait !== null) out.review_wait_min = wait;
  const rework = explicit(/\brework_min[:=]\s*(\d+(?:\.\d+)?)/);
  if (rework !== null) out.rework_min = rework;
  return out;
}

function six(m) {
  return {
    e2e_min: m.e2e_min,
    failure: m.failure,
    rework: { rework_min: m.rework_min, fix_rounds: m.fix_rounds,
      qa_blocks: m.qa_blocks },
    gate_reminder: m.gate_reminder,
    batch: { files: m.batch_files, add: m.batch_add, del: m.batch_del },
    human: { interventions: m.interventions,
      review_wait_min: m.review_wait_min },
    cost: m.cost,
  };
}

// Parse measurement rows: table lines under "## Rows" whose
// first cell is a date. Frozen legacy rows #1-#10 may lack a
// token; rows from #11 must carry a valid canonical token.
// Token detection is broad (any "metrics:<key>=" shape) so a
// near-miss token fails strict parsing instead of falling back
// to legacy derivation or salvaging explicit fields. Prose
// like "six metrics: end-to-end ..." has no key= and is safe.
export function extract(text) {
  const rows = [];
  let inRows = false;
  let sawRows = false;
  for (const line of text.split('\n')) {
    if (/^## Rows\s*$/.test(line)) {
      inRows = true; sawRows = true; continue;
    }
    if (inRows && /^## /.test(line)) break;
    if (!inRows || !/^\|\s*\d{4}-\d{2}-\d{2}\s*\|/.test(line)) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    const date = cells[0];
    const [y, mo, d] = date.split('-').map(Number);
    const parsed = new Date(Date.UTC(y, mo - 1, d));
    if (parsed.getUTCFullYear() !== y ||
        parsed.getUTCMonth() !== mo - 1 ||
        parsed.getUTCDate() !== d) {
      throw new Error(`invalid measurement row date: ${date}`);
    }
    const ordinal = rows.length + 1;
    const hits = [...line.matchAll(/metrics\s*:\s*[a-z][a-z0-9_]*=/gi)];
    const task = (cells[1] ?? '')
      .split(/\s*metrics\s*:\s*[a-z][a-z0-9_]*=/i)[0].trim() || `row #${ordinal}`;
    let metrics;
    let source;
    if (hits.length > 1) {
      throw new Error(`${date} ${task}: multiple metrics tokens`);
    } else if (hits.length === 1) {
      source = 'canonical';
      const token = line.slice(hits[0].index).split('|')[0].trim();
      try {
        metrics = parseToken(token, ordinal);
      } catch (err) {
        throw new Error(`${date} ${task}: ${err.message}`);
      }
    } else if (ordinal > 10) {
      throw new Error(`${date} ${task}: row #${ordinal} missing ` +
        'canonical metrics token (required from row #11)');
    } else {
      source = 'legacy';
      metrics = legacyMetrics(cells, line);
    }
    rows.push({ date, task, source, type: metrics.type,
      lane: metrics.lane, metrics: six(metrics) });
  }
  if (!sawRows) throw new Error('missing ## Rows section');
  if (rows.length < 11) {
    throw new Error('expected at least 11 measurement rows ' +
      `(frozen legacy #1-#10 plus row #11), got ${rows.length}`);
  }
  return rows;
}

function median(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function summarize(rows) {
  const count = (pick) => {
    const out = {};
    for (const row of rows) {
      const value = pick(row);
      if (typeof value === 'string' && !value.startsWith('unavailable:')) {
        out[value] = (out[value] ?? 0) + 1;
      }
    }
    return out;
  };
  const flat = (row) => ({
    e2e_min: row.metrics.e2e_min,
    rework_min: row.metrics.rework.rework_min,
    fix_rounds: row.metrics.rework.fix_rounds,
    qa_blocks: row.metrics.rework.qa_blocks,
    batch_files: row.metrics.batch.files,
    batch_add: row.metrics.batch.add,
    batch_del: row.metrics.batch.del,
    interventions: row.metrics.human.interventions,
    review_wait_min: row.metrics.human.review_wait_min,
    cost: row.metrics.cost,
  });
  const medians = {};
  const unavailableCounts = {};
  for (const key of [...NUMERIC, 'qa_blocks', 'cost']) {
    const values = rows.map((r) => flat(r)[key]);
    unavailableCounts[key] = values.filter(
      (v) => typeof v === 'string').length;
    if (key !== 'cost') {
      medians[key] = median(values.filter((v) => typeof v === 'number'));
    }
  }
  const costByCurrency = {};
  for (const row of rows) {
    const cost = row.metrics.cost;
    if (cost && typeof cost === 'object') {
      (costByCurrency[cost.currency] ??= []).push(cost.amount);
    }
  }
  for (const [currency, amounts] of Object.entries(costByCurrency)) {
    costByCurrency[currency] = median(amounts);
  }
  medians.cost_by_currency = costByCurrency;
  return {
    row_count: rows.length,
    canonical: rows.filter((r) => r.source === 'canonical').length,
    legacy: rows.filter((r) => r.source === 'legacy').length,
    by_type: count((r) => r.type),
    by_lane: count((r) => r.lane),
    by_failure: count((r) => r.metrics.failure),
    by_gate_reminder: count((r) => r.metrics.gate_reminder),
    medians,
    unavailable_counts: unavailableCounts,
  };
}

const HEADER = '| Date | Task | Project | Role | Brief | Skill | ' +
  'Artefact | CI | Review | Escaped | Wall | Load | Tokens | Drop | ' +
  'Silence | Ben | Tier | Sec |\n';
const CANONICAL = 'metrics: type=harness lane=standard e2e_min=20 ' +
  'failure=pending-14d rework_min=5 fix_rounds=1 batch_files=7 ' +
  'batch_add=120 batch_del=30 interventions=3 ' +
  'review_wait_min=unavailable:not-recorded ' +
  'cost=unavailable:platform-no-usage-report';
const legacyRow = (task, escaped, wall, artefact = 'yes') =>
  `| 2026-12-12 | ${task} | ai-coworkers | Leader | ` +
  `prescriptive | none | ${artefact} | green / 0 fix rounds | PASS | ` +
  `${escaped} | ${wall} | ~2400 | unavailable | none | none | ` +
  '1 decision | D0 | clean |\n';
// Frozen legacy #1-#10 (failure derivation + prose guard) plus
// canonical #11: the minimum shape extract() accepts.
const DEMO = '## Rows\n\n' + HEADER +
  legacyRow('DEMO-LEGACY-NONE', 'none', '~10 min / 2 dispatches',
    'yes: diff 3 files +49/-1') +
  legacyRow('DEMO-LEGACY-REVERT', 'revert of merge abc', '~10 min') +
  legacyRow('DEMO-LEGACY-HOTFIX', 'hotfix shipped day 2', '~10 min') +
  legacyRow('DEMO-LEGACY-ESCAPED',
    'escaped defect found day 3, no hotfix, no revert', '2h 30 min') +
  legacyRow('DEMO-LEGACY-PENDING',
    'pending-14d, revisit 2026-12-26', '~10 min') +
  legacyRow('DEMO-LEGACY-6', 'pending-14d, revisit 2026-12-26',
    '~10 min') +
  legacyRow('DEMO-LEGACY-7', 'pending-14d, revisit 2026-12-26',
    '~10 min') +
  legacyRow('DEMO-LEGACY-8', 'pending-14d, revisit 2026-12-26',
    '~10 min') +
  legacyRow('DEMO-LEGACY-9', 'pending-14d, revisit 2026-12-26',
    '~10 min') +
  legacyRow('DEMO-LEGACY-10 six metrics: end-to-end ~20 min, ' +
    'cost unavailable', 'pending-14d, revisit 2026-12-31', '~10 min') +
  `| 2026-12-17 | DEMO-CANONICAL ${CANONICAL} | ai-coworkers | ` +
  'Leader | prescriptive | none | yes | green / 1 fix round | PASS | ' +
  'pending-14d, revisit 2026-12-31 | ~20 min / 2 dispatches | ' +
  '~2400 | unavailable | none | none | 1 approval | D0 | clean |\n';

function demo() {
  const rows = extract(DEMO);
  const summary = summarize(rows);
  const canonical = rows[10];
  const legacy = rows[0];
  const failures = rows.slice(0, 5).map((r) => r.metrics.failure);
  const checks = [
    ['canonical parsed', canonical.source === 'canonical' &&
      canonical.type === 'harness' && canonical.lane === 'standard' &&
      canonical.metrics.e2e_min === 20 &&
      canonical.metrics.batch.files === 7 &&
      canonical.metrics.human.interventions === 3 &&
      canonical.metrics.cost ===
        'unavailable:platform-no-usage-report'],
    ['legacy derived', legacy.source === 'legacy' &&
      legacy.metrics.e2e_min === 10 &&
      legacy.metrics.rework.fix_rounds === 0 &&
      legacy.metrics.batch.add === 49 &&
      legacy.metrics.human.interventions ===
        'unavailable:legacy-not-recorded' &&
      legacy.metrics.cost === 'unavailable:legacy-no-usage-report'],
    ['legacy failure cases', failures.join(',') ===
      'none,revert,hotfix,escaped,pending-14d'],
    ['legacy compound wall 2h 30 min', rows[3].metrics.e2e_min === 150],
    ['legacy prose six metrics stays legacy',
      rows[9].source === 'legacy'],
    ['summary counts', summary.row_count === 11 &&
      summary.canonical === 1 && summary.legacy === 10 &&
      summary.by_type.harness === 1 &&
      summary.by_failure['pending-14d'] === 7 &&
      summary.by_failure.escaped === 1 &&
      summary.medians.e2e_min === 10 &&
      summary.unavailable_counts.cost === 11],
  ];
  for (const [name, ok] of checks) {
    if (!ok) { console.error(`FAIL demo: ${name}`); process.exit(1); }
    console.log(`PASS demo: ${name}`);
  }
  const NEW = CANONICAL.replace('fix_rounds=1',
    'fix_rounds=1 qa_blocks=2 gate_reminder=no');
  const parsedNew = parseToken(NEW, 20);
  const newChecks = [
    ['loop1 token parsed', parsedNew.qa_blocks === 2 &&
      parsedNew.gate_reminder === 'no'],
  ];
  for (const [name, ok] of newChecks) {
    if (!ok) { console.error(`FAIL demo: ${name}`); process.exit(1); }
    console.log(`PASS demo: ${name}`);
  }
  const negatives = [
    ['invalid lane', CANONICAL.replace('lane=standard', 'lane=turbo')],
    ['invalid type', CANONICAL.replace('type=harness', 'type=chore')],
    ['invalid failure',
      CANONICAL.replace('failure=pending-14d', 'failure=broken')],
    ['cost unavailable without reason',
      CANONICAL.replace('cost=unavailable:platform-no-usage-report',
        'cost=unavailable')],
    ['negative numeric', CANONICAL.replace('e2e_min=20', 'e2e_min=-5')],
    ['malformed token', 'metrics: type=harness lane standard'],
    ['missing key', CANONICAL.replace(' interventions=3', '')],
    ['unknown key', `${CANONICAL} tokens=42`],
    ['e2e_min zero', CANONICAL.replace('e2e_min=20', 'e2e_min=0')],
    ['batch_files zero',
      CANONICAL.replace('batch_files=7', 'batch_files=0')],
    ['cost zero', CANONICAL.replace(
      'cost=unavailable:platform-no-usage-report', 'cost=0USD')],
    ['cost malformed amount', CANONICAL.replace(
      'cost=unavailable:platform-no-usage-report', 'cost=1.2.3USD')],
    ['cost lowercase currency', CANONICAL.replace(
      'cost=unavailable:platform-no-usage-report', 'cost=1.23usd')],
    ['cost missing currency', CANONICAL.replace(
      'cost=unavailable:platform-no-usage-report', 'cost=1.23')],
    ['duplicate key',
      CANONICAL.replace('lane=standard', 'lane=standard lane=fast')],
    ['non-integer fix_rounds',
      CANONICAL.replace('fix_rounds=1', 'fix_rounds=1.5')],
    ['decimal integer fix_rounds',
      CANONICAL.replace('fix_rounds=1', 'fix_rounds=1.0')],
    ['non-integer batch_add',
      CANONICAL.replace('batch_add=120', 'batch_add=12.5')],
    ['type unavailable',
      CANONICAL.replace('type=harness', 'type=unavailable:unknown')],
    ['lane unavailable',
      CANONICAL.replace('lane=standard', 'lane=unavailable:unknown')],
    ['failure unavailable', CANONICAL.replace(
      'failure=pending-14d', 'failure=unavailable:unknown')],
    ['reordered keys', CANONICAL.replace(
      'metrics: type=harness lane=standard',
      'metrics: lane=standard type=harness')],
    ['nospace prefix',
      CANONICAL.replace('metrics: type=', 'metrics:type=')],
    ['twospace prefix',
      CANONICAL.replace('metrics: type=', 'metrics:  type=')],
    ['double-space separator',
      CANONICAL.replace(' lane=', '  lane=')],
  ];
  for (const [name, token] of negatives) {
    let rejected = false;
    try { parseToken(token, 11); } catch { rejected = true; }
    if (!rejected) {
      console.error(`FAIL negative demo: ${name} accepted`);
      process.exit(1);
    }
    console.log(`PASS negative demo: ${name} rejected`);
  }
  const PILOT = `${NEW} verify_artefact=before-after-both driver_declared=yes verify_min=12 verify_dispatches=1 verify_tokens=unavailable:platform-no-usage-report driver_maintenance_min=0 verdict_changed=yes feature_map=row-updated`;
  const parsedPilot = parseToken(PILOT, 23);
  const pilotChecks = [
    ['pilot group parsed', parsedPilot.verify_artefact ===
      'before-after-both' && parsedPilot.verify_min === 12 &&
      parsedPilot.feature_map === 'row-updated'],
  ];
  for (const [name, ok] of pilotChecks) {
    if (!ok) { console.error(`FAIL demo: ${name}`); process.exit(1); }
    console.log(`PASS demo: ${name}`);
  }
  const loop1Negatives = [
    ['row #20 missing qa_blocks', CANONICAL],
    ['row #20 missing gate_reminder',
      NEW.replace(' gate_reminder=no', '')],
    ['gate_reminder invalid',
      NEW.replace('gate_reminder=no', 'gate_reminder=maybe')],
    ['qa_blocks non-integer',
      NEW.replace('qa_blocks=2', 'qa_blocks=1.5')],
    ['old row with loop1 fields', NEW, 19],
    ['pilot group partial', `${NEW} verify_artefact=none`, 23],
    ['pilot enum invalid',
      PILOT.replace('feature_map=row-updated', 'feature_map=done'), 23],
    ['pilot verify_min negative',
      PILOT.replace('verify_min=12', 'verify_min=-1'), 23],
  ];
  for (const [name, token, ord] of loop1Negatives) {
    let rejected = false;
    try { parseToken(token, ord ?? 20); } catch { rejected = true; }
    if (!rejected) {
      console.error(`FAIL negative demo: ${name} accepted`);
      process.exit(1);
    }
    console.log(`PASS negative demo: ${name} rejected`);
  }
  const extractNegatives = [
    ['row #12 without token',
      DEMO + legacyRow('DEMO-FUTURE', 'pending-14d', '~5 min')],
    ['row #11 token removed', DEMO.replace(CANONICAL, 'no token')],
    ['reordered token in row', DEMO.replace(
      'metrics: type=harness lane=standard',
      'metrics: lane=standard type=harness')],
    ['nospace token in row',
      DEMO.replace('metrics: type=', 'metrics:type=')],
    ['twospace token in row',
      DEMO.replace('metrics: type=', 'metrics:  type=')],
    ['capitalised token in row',
      DEMO.replace('metrics: type=', 'Metrics: type=')],
    ['space-before-colon token in row',
      DEMO.replace('metrics: type=', 'metrics : type=')],
    ['near-miss token no salvage', DEMO.replace(
      'metrics: type=harness',
      'metrics: type=harness interventions=9 typo=1')],
    ['invalid row date', DEMO.replace('2026-12-17', '2026-02-30')],
    ['fewer than 11 rows',
      DEMO.replace(/\| 2026-12-17 \| DEMO-CANONICAL.*\n/, '')],
    ['missing Rows section', '# measurement\n\nno rows here\n'],
  ];
  for (const [name, text] of extractNegatives) {
    let rejected = false;
    try { extract(text); } catch { rejected = true; }
    if (!rejected) {
      console.error(`FAIL negative demo: ${name} accepted`);
      process.exit(1);
    }
    console.log(`PASS negative demo: ${name} rejected`);
  }
  console.log(JSON.stringify({ rows, summary }, null, 2));
}

const args = process.argv.slice(2);
let file = null;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--demo' && args.length === 1) {
    demo();
    process.exit(0);
  } else if (args[i] === '--file' && file === null &&
      args[i + 1] && !args[i + 1].startsWith('--')) {
    file = args[i + 1];
    i += 1;
  } else {
    console.error('usage: extract-metrics.mjs [--file PATH] | --demo');
    process.exit(2);
  }
}
const target = file ?? path.join(
  path.dirname(fileURLToPath(import.meta.url)), '..',
  'docs', 'measurement.md');
let text;
try {
  text = fs.readFileSync(target, 'utf-8');
} catch (err) {
  console.error(`error: cannot read ${target}: ${err.message}`);
  process.exit(1);
}
try {
  const rows = extract(text);
  console.log(JSON.stringify(
    { source: target, rows, summary: summarize(rows) }, null, 2));
} catch (err) {
  console.error(`error: ${err.message}`);
  process.exit(1);
}
