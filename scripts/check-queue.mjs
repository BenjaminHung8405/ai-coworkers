#!/usr/bin/env node
// Deterministic queue/WIP checker. Usage:
//   node scripts/check-queue.mjs --demo
//   node scripts/check-queue.mjs '<json snapshot>'
export const LIMITS = { running: 2, review: 3, ageWarnMin: 1440,
  reviewWaitWarnMin: 480, approvalsWarnPerDay: 6, interventionsWarnPerDay: 10 };
const TOP = new Set(["running","review_queue","candidate","interventions_today","approvals_today","fatigue_audit_recorded"]);
const ITEM = new Set(["id","age_min","blocker","owner","next_action","files","contracts","review_wait_min","contract_owner","sequenced_after"]);
const CAND = new Set(["id","kind","files","contracts","contract_owner","sequenced_after"]);
function noUnknown(obj, allowed, where) {
  for (const k of Object.keys(obj)) if (!allowed.has(k)) throw new Error(`unknown field ${where}.${k}`);
}
function reqStr(v, field) {
  if (typeof v !== "string" || !v.trim()) throw new Error(`${field} non-empty string required`);
  return v.trim();
}
function isNonNegInt(v) { return Number.isInteger(v) && v >= 0; }
function normPath(p) {
  const raw = p.trim().normalize("NFC");
  if (/[*?\[\]{}~:]/.test(raw) || raw.includes("\\") || raw.startsWith("/"))
    throw new Error(`non-canonical ownership path: ${p}`);
  let s = raw.toLowerCase();
  while (s.startsWith("./")) s = s.slice(2);
  s = s.replace(/\/+$/, "");
  if (!s || s.split("/").some((seg) => !seg || seg === "." || seg === ".."))
    throw new Error(`non-canonical ownership path: ${p}`);
  return s;
}
function seqFields(raw, where) {
  const out = {};
  if (raw.contract_owner !== undefined) out.contract_owner = reqStr(raw.contract_owner, `${where}.contract_owner`);
  if (raw.sequenced_after !== undefined) {
    if (!Array.isArray(raw.sequenced_after) || !raw.sequenced_after.length ||
        raw.sequenced_after.some((x) => typeof x !== "string" || !x.trim()))
      throw new Error(`${where}.sequenced_after must be a non-empty array of ids`);
    out.sequenced_after = raw.sequenced_after.map((x) => x.trim());
  }
  if ((out.contract_owner === undefined) !== (out.sequenced_after === undefined))
    throw new Error(`${where}: contract_owner and sequenced_after go together`);
  return out;
}
function strArr(v, field, paths=false) {
  if (!Array.isArray(v) || v.some((x) => typeof x !== "string" || !x.trim()))
    throw new Error(`${field} must be an array of non-empty strings`);
  return paths ? v.map(normPath) : v.map((x) => x.trim().toLowerCase());
}
function item(raw, kind) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw new Error(`${kind} item must be an object`);
  noUnknown(raw, ITEM, kind);
  const out = { id: reqStr(raw.id, `${kind}.id`), blocker: reqStr(raw.blocker, `${kind}.blocker`),
    owner: reqStr(raw.owner, `${kind}.owner`), next_action: reqStr(raw.next_action, `${kind}.next_action`) };
  if (!isNonNegInt(raw.age_min)) throw new Error(`${out.id}: age_min non-negative integer required`);
  out.age_min = raw.age_min;
  out.files = strArr(raw.files, `${out.id}.files`, true);
  out.contracts = strArr(raw.contracts, `${out.id}.contracts`);
  if (kind === "review") {
    if (!isNonNegInt(raw.review_wait_min))
      throw new Error(`${out.id}: review_wait_min non-negative integer required`);
    out.review_wait_min = raw.review_wait_min;
  } else if (raw.review_wait_min !== undefined)
    throw new Error(`${out.id}: review_wait_min only on review items`);
  if (!out.files.length && !out.contracts.length)
    throw new Error(`${out.id}: queued item must own at least one file or contract`);
  Object.assign(out, seqFields(raw, out.id));
  return out;
}
function overlaps(a, b) {
  const files = a.files.filter((f) => b.files.some((g) => f === g || f.startsWith(g + "/") || g.startsWith(f + "/")));
  const contracts = a.contracts.filter((c) => b.contracts.includes(c));
  return { files, contracts };
}
function sequencedPair(a, b) {
  const seq = (x, y) => x.contract_owner && x.sequenced_after?.some(
    (id) => id.toLowerCase() === y.id.toLowerCase());
  return seq(a, b) || seq(b, a);
}
export function checkQueue(snap) {
  if (!snap || typeof snap !== "object" || Array.isArray(snap))
    throw new Error("snapshot object required");
  noUnknown(snap, TOP, "snapshot");
  if (!Array.isArray(snap.running) || !Array.isArray(snap.review_queue))
    throw new Error("running and review_queue arrays required");
  const running = snap.running.map((x) => item(x, "running"));
  const review = snap.review_queue.map((x) => item(x, "review"));
  const all = [...running, ...review];
  for (const list of [running, review]) {
    const ids = list.map((x) => x.id.toLowerCase());
    if (new Set(ids).size !== ids.length) throw new Error("duplicate queue id within a queue");
  }
  for (const f of ["interventions_today", "approvals_today"])
    if (!isNonNegInt(snap[f]))
      throw new Error(`${f} non-negative integer required`);
  if (snap.interventions_today < snap.approvals_today)
    throw new Error("interventions_today must be >= approvals_today (interventions include approvals)");
  if (snap.fatigue_audit_recorded !== undefined && typeof snap.fatigue_audit_recorded !== "boolean")
    throw new Error("fatigue_audit_recorded must be boolean");
  if (running.length > LIMITS.running)
    throw new Error(`WIP exceeded: ${running.length} running > ${LIMITS.running}`);
  if (review.length > LIMITS.review)
    throw new Error(`review queue exceeded: ${review.length} > ${LIMITS.review}`);
  // Existing slices must already be independent (same id in both
  // queues = one task in fix-round, counted in both, not overlap).
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    if (all[i].id.toLowerCase() === all[j].id.toLowerCase()) continue;
    const o = overlaps(all[i], all[j]);
    if (!o.files.length && o.contracts.length && sequencedPair(all[i], all[j])) continue;
    if (o.files.length || o.contracts.length)
      throw new Error(`slice overlap ${all[i].id} vs ${all[j].id}: files=${o.files.join(",")} contracts=${o.contracts.join(",")}`);
  }
  const warnings = [];
  for (const x of all)
    if (x.age_min > LIMITS.ageWarnMin)
      warnings.push(`stale:${x.id} age_min=${x.age_min} blocker=${x.blocker} owner=${x.owner} next=${x.next_action}`);
  for (const x of review)
    if (x.review_wait_min > LIMITS.reviewWaitWarnMin)
      warnings.push(`review-wait:${x.id} review_wait_min=${x.review_wait_min} owner=${x.owner} next=${x.next_action}`);
  if ((snap.approvals_today ?? 0) >= LIMITS.approvalsWarnPerDay)
    warnings.push(`approval-fatigue approvals_today=${snap.approvals_today} interventions_today=${snap.interventions_today}`);
  if ((snap.interventions_today ?? 0) >= LIMITS.interventionsWarnPerDay)
    warnings.push(`intervention-load interventions_today=${snap.interventions_today}`);
  const fatigued = snap.approvals_today >= LIMITS.approvalsWarnPerDay ||
    snap.interventions_today >= LIMITS.interventionsWarnPerDay;
  let action = "dispatch-ok";
  if (fatigued && snap.fatigue_audit_recorded !== true) action = "fatigue-hold";
  else if (review.length >= LIMITS.review) action = "stop-generation";
  else if (running.length >= LIMITS.running) action = "wip-full";
  if (snap.candidate !== undefined) {
    const c = snap.candidate;
    if (!c || typeof c !== "object" || Array.isArray(c)) throw new Error("candidate object required");
    noUnknown(c, CAND, "candidate");
    const cand = { id: reqStr(c.id, "candidate.id"),
      files: strArr(c.files, "candidate.files", true),
      contracts: strArr(c.contracts, "candidate.contracts"),
      ...seqFields(c, "candidate") };
    if (!["generation", "finish"].includes(c.kind))
      throw new Error("candidate.kind must be generation|finish");
    const queued = all.find((x) => x.id.toLowerCase() === cand.id.toLowerCase());
    if (c.kind === "generation") {
      if (queued) throw new Error(`candidate id already queued: ${cand.id}`);
      if (!cand.files.length && !cand.contracts.length)
        throw new Error("generation candidate must own at least one file or contract");
      if (review.length >= LIMITS.review)
        throw new Error("stop-generation: review queue full, review/merge/close first");
      if (running.length >= LIMITS.running)
        throw new Error(`WIP full: ${running.length} running, candidate ${cand.id} must wait`);
      if (fatigued && snap.fatigue_audit_recorded !== true)
        throw new Error("fatigue gate: record approval audit (fatigue_audit_recorded) before new generation");
    } else {
      if (!queued) throw new Error(`finish candidate must name a queued id: ${cand.id}`);
      action = "candidate-accepted-finish";
    }
    for (const r of all) {
      if (r.id.toLowerCase() === cand.id.toLowerCase()) continue;
      const o = overlaps(cand, r);
      if (!o.files.length && !o.contracts.length) continue;
      if (!o.files.length && sequencedPair(cand, r)) {
        warnings.push(`sequenced-contract:${cand.id} after ${r.id} owner=${cand.contract_owner ?? r.contract_owner}`);
        if (c.kind === "generation") action = "sequenced-wait";
        continue;
      }
      throw new Error(`slice overlap with ${r.id}: files=${o.files.join(",")} contracts=${o.contracts.join(",")}`);
    }
  }
  return { running: running.length, review: review.length, action, warnings };
}
const R = (id, extra = {}) => ({ id, age_min: 30, blocker: "none", owner: "leader",
  next_action: "continue", files: [`${id.toLowerCase()}.md`], contracts: [], ...extra });
const Q = (id, extra = {}) => ({ ...R(id), review_wait_min: 60, ...extra });
const C = (id, extra = {}) => ({ id, kind: "generation", files: ["cand.md"], contracts: [], ...extra });
const demo = [
  ["empty queue", { running: [], review_queue: [] }, "dispatch-ok"],
  ["candidate ok", { running: [R("A", { files: ["a.md"] })], review_queue: [],
    candidate: C("B", { files: ["b.md"] }) }, "dispatch-ok"],
  ["wip full", { running: [R("A"), R("B")], review_queue: [] }, "wip-full"],
  ["review full stops generation", { running: [], review_queue: [Q("P1"), Q("P2"), Q("P3")] }, "stop-generation"],
  ["finish queued PR review full", { running: [], review_queue: [Q("P1", { files: ["x.md"] }), Q("P2"), Q("P3")],
    candidate: C("P1", { kind: "finish", files: ["x.md"] }) }, "candidate-accepted-finish"],
  ["fix-round same id both queues", { running: [R("A", { files: ["a.md"] })],
    review_queue: [Q("A", { files: ["a.md"] })] }, "dispatch-ok"],
  ["sequenced contract", { running: [R("A", { contracts: ["api"] })], review_queue: [],
    candidate: C("B", { contracts: ["api"], contract_owner: "leader", sequenced_after: ["a"] }) }, "sequenced-wait"],
  ["sequenced pair running", { running: [R("A", { contracts: ["api"] }),
    R("B", { contracts: ["api"], contract_owner: "leader", sequenced_after: ["A"] })],
    review_queue: [] }, "wip-full"],
  ["fatigue audited generation", { running: [], review_queue: [], approvals_today: 6,
    interventions_today: 6, fatigue_audit_recorded: true,
    candidate: C("B", { files: ["b.md"] }) }, "dispatch-ok"],
  ["stale + fatigue warn", { running: [R("A", { age_min: 2000, blocker: "waiting" })],
    review_queue: [Q("P1", { review_wait_min: 900 })], approvals_today: 6, interventions_today: 10 }, "fatigue-hold"],
];
const negatives = [
  ["running over WIP", { running: [R("A"), R("B"), R("C")], review_queue: [] }, /WIP exceeded/],
  ["review over limit", { running: [], review_queue: [Q("P1"), Q("P2"), Q("P3"), Q("P4")] }, /review queue exceeded/],
  ["candidate WIP full", { running: [R("A"), R("B")], review_queue: [], candidate: C("C") }, /WIP full/],
  ["candidate review full", { running: [], review_queue: [Q("P1"), Q("P2"), Q("P3")], candidate: C("C") }, /stop-generation/],
  ["file overlap normalized", { running: [R("A", { files: ["docs/x.md"] })], review_queue: [],
    candidate: C("B", { files: ["./Docs/X.md"] }) }, /slice overlap/],
  ["dir overlap", { running: [R("A", { files: ["docs"] })], review_queue: [],
    candidate: C("B", { files: ["docs/x.md"] }) }, /slice overlap/],
  ["review-queue overlap", { running: [], review_queue: [Q("P1", { files: ["x.md"] })],
    candidate: C("B", { files: ["x.md"] }) }, /slice overlap/],
  ["running pair overlap", { running: [R("A", { files: ["x.md"] }), R("B", { files: ["x.md"] })],
    review_queue: [] }, /slice overlap/],
  ["contract overlap unsequenced", { running: [R("A", { contracts: ["api"] })], review_queue: [],
    candidate: C("B", { contracts: ["api"] }) }, /slice overlap/],
  ["unknown field typo", { running: [], review_queue: [], candidate: { ...C("B"), file: ["x.md"] } }, /unknown field/],
  ["missing files", { running: [{ id: "A", age_min: 1, blocker: "none", owner: "l", next_action: "go", contracts: [] }],
    review_queue: [] }, /files/],
  ["missing review_wait", { running: [], review_queue: [R("P1")] }, /review_wait_min/],
  ["missing owner", { running: [R("A", { owner: " " })], review_queue: [] }, /owner/],
  ["glob ownership", { running: [R("A", { files: ["docs/*.md"] })], review_queue: [] }, /non-canonical/],
  ["duplicate id same queue", { running: [R("A"), R("a")], review_queue: [] }, /duplicate/],
  ["negative age", { running: [R("A", { age_min: -1 })], review_queue: [] }, /age_min/],
  ["non-canonical double slash", { running: [R("A", { files: ["docs//x.md"] })], review_queue: [] }, /non-canonical/],
  ["non-canonical dot segment", { running: [R("A", { files: ["docs/./x.md"] })], review_queue: [] }, /non-canonical/],
  ["non-canonical parent", { running: [R("A", { files: ["docs/../x.md"] })], review_queue: [] }, /non-canonical/],
  ["non-canonical leading slash", { running: [R("A", { files: ["/docs/x.md"] })], review_queue: [] }, /non-canonical/],
  ["non-canonical backslash", { running: [R("A", { files: ["docs\\x.md"] })], review_queue: [] }, /non-canonical/],
  ["root ownership", { running: [R("A", { files: ["."] })], review_queue: [] }, /non-canonical/],
  ["bracket glob", { running: [R("A", { files: ["docs/[x].md"] })], review_queue: [] }, /non-canonical/],
  ["empty ownership generation", { running: [], review_queue: [], candidate: C("B", { files: [] }) }, /own at least one/],
  ["finish unqueued", { running: [], review_queue: [], candidate: C("B", { kind: "finish" }) }, /queued id/],
  ["fatigue unaudited generation", { running: [], review_queue: [], approvals_today: 6,
    interventions_today: 6, candidate: C("B", { files: ["b.md"] }) }, /fatigue gate/],
  ["load inconsistent", { running: [], review_queue: [], approvals_today: 3,
    interventions_today: 1 }, /must be >=/],
  ["empty queued ownership", { running: [R("A", { files: [] })], review_queue: [] }, /own at least one/],
  ["contract_owner bad type", { running: [], review_queue: [],
    candidate: C("B", { files: ["b.md"], contract_owner: 123, sequenced_after: ["A"] }) }, /contract_owner/],
];
const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--demo") {
  for (const [name, snap, want] of demo) {
    const got = checkQueue({ interventions_today: 0, approvals_today: 0, ...snap });
    if (got.action !== want) { console.error(`FAIL ${name}: ${got.action} != ${want}`); process.exit(1); }
    console.log(`PASS ${name}: action=${got.action} warnings=${got.warnings.join(";") || "none"}`);
  }
  for (const [name, snap, re] of negatives) {
    let err = null;
    try { checkQueue({ interventions_today: 0, approvals_today: 0, ...snap }); } catch (e) { err = e; }
    if (!err || !re.test(err.message)) {
      console.error(`FAIL negative demo: ${name}: ${err ? err.message : "accepted"}`); process.exit(1);
    }
    console.log(`PASS negative demo: ${name} rejected (${err.message})`);
  }
} else if (args.length === 1 && !args[0].startsWith("--")) {
  let snap;
  try { snap = JSON.parse(args[0]); } catch { console.error("usage: check-queue.mjs --demo | '<json>'"); process.exit(2); }
  try {
    const got = checkQueue(snap);
    console.log(`queue running=${got.running}/${LIMITS.running} review=${got.review}/${LIMITS.review} action=${got.action}`);
    for (const w of got.warnings) console.log(`WARN ${w}`);
  } catch (e) { console.error(`FAIL ${e.message}`); process.exit(1); }
} else {
  console.error("usage: check-queue.mjs --demo | '<json>'");
  process.exit(2);
}
