#!/usr/bin/env node
// Validate blast-radius lane against explicit trigger flags.
// Usage: node scripts/check-lane.mjs --demo
//        node scripts/check-lane.mjs '{"lane":"fast","triggers":[]}'
const HIGH = new Set(["auth","billing","data","migration","secret",
  "production","firmware","network","safety","irreversible"]);
const STANDARD = new Set(["contract","ui","new-domain",
  "cross-module","unclear-scope","behaviour"]);
const ALIASES = { prod: "production", unclear: "unclear-scope" };
export function normalizeTriggers(triggers = []) {
  return triggers.map((raw) => {
    const t = ALIASES[String(raw).toLowerCase()] ?? String(raw).toLowerCase();
    if (!HIGH.has(t) && !STANDARD.has(t)) throw new Error(`unknown trigger: ${raw}`);
    return t;
  });
}
export function requiredLane(rawTriggers = []) {
  const triggers = normalizeTriggers(rawTriggers);
  if (triggers.some((t) => HIGH.has(t))) return "high-risk";
  if (triggers.some((t) => STANDARD.has(t))) return "standard";
  return "fast";
}
export function checkLane({ lane, triggers }) {
  if (!Array.isArray(triggers)) throw new Error("triggers array required");
  const required = requiredLane(triggers);
  const rank = { fast: 0, standard: 1, "high-risk": 2 };
  if (!(lane in rank)) throw new Error(`unknown lane: ${lane}`);
  if (rank[lane] < rank[required]) {
    throw new Error(`lane ${lane} below required ${required} for triggers ${triggers.join(",")}`);
  }
  return required;
}
const demo = [
  ["docs typo", "fast", []],
  ["known bug with test", "fast", []],
  ["UI feature", "standard", ["ui"]],
  ["API contract", "standard", ["contract"]],
  ["auth session", "high-risk", ["auth"]],
  ["firmware production", "high-risk", ["firmware", "production"]],
];
const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--demo") {
  for (const [name, lane, triggers] of demo) {
    checkLane({ lane, triggers });
    console.log(`PASS ${name}: ${lane}`);
  }
  const negatives = [["auth", ["auth"]], ["prod alias", ["prod"]],
    ["UI alias", ["UI"]], ["unclear alias", ["unclear"]],
    ["unknown trigger", ["unknown-xyz"]],
    ["auth as standard", ["auth"], "standard"]];
  for (const [name, triggers, lane = "fast"] of negatives) {
    let rejected = false;
    try { checkLane({ lane, triggers }); } catch { rejected = true; }
    if (!rejected) { console.error(`FAIL negative demo: ${name} entered fast lane`); process.exit(1); }
    console.log(`PASS negative demo: ${name} cannot enter fast lane`);
  }
} else if (args.length === 1 && !args[0].startsWith("--")) {
  let input;
  try { input = JSON.parse(args[0]); } catch { console.error("usage: check-lane.mjs --demo | '<json>'"); process.exit(2); }
  if (!input || typeof input !== "object" || !Array.isArray(input.triggers)) {
    console.error("usage: JSON requires lane and triggers array"); process.exit(2);
  }
  console.log(`PASS lane ${input.lane} (required ${checkLane(input)})`);
} else {
  console.error("usage: check-lane.mjs --demo | '<json>'");
  process.exit(2);
}
