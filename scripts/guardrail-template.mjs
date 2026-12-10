// scripts/guardrail-template.mjs — runnable guardrail-checker skeleton.
//
// Copy this file into a new project as scripts/check-boundaries.mjs and
// write its config as scripts/check-boundaries.config.json (see
// docs/gates/guardrail-template.md §2 for the config schema). Then edit
// the config — not this script — to describe the new project.
//
// Simplified, config-driven form of the worked-example checker
// (techdailyvn-render scripts/check-boundaries.mjs): same shape, smaller
// surface. Node only, builtins only (node:fs, node:path, node:url). No
// auto-fix, no file modification, no network.
//
// What it does:
//   1. Load the config (missing config = exit 1, message `config missing`).
//   2. Expand the fixed scope: exact files plus single-`*` globs
//      (dir/*.mjs, dir/*.test.mjs). A missing scope file or directory is
//      exit 1. The scope is fixed, never recursive.
//   3. For each file, strip // and /* */ comments (line numbers
//      preserved), then match static imports, dynamic import() and
//      require() with regexes.
//   4. Normalize specifiers by stripping the `node:` prefix (node:fs
//      is fs), resolve relative specifiers to repo-relative paths, and
//      check each against the allowlist of the file's class.
//   5. Report violations sorted by file:line. Deterministic: files
//      sorted, no timestamps, nothing else on stdout/stderr.
//
// Deliberately left out (add only with a recorded reason): cycle
// detection on the relative-import graph, and full parsing. The regex
// approach can false-positive on a string literal containing
// import-like text; see docs/gates/guardrail-template.md §3.6.
//
// Usage:
//   node scripts/check-boundaries.mjs [config-path]
// The config path defaults to scripts/check-boundaries.config.json in
// the same repo. The output prefix is derived from this script's own
// filename, so renaming the copy renames the output.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_NAME = path.basename(fileURLToPath(import.meta.url), '.mjs');
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG_PATH = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(REPO_ROOT, 'scripts', 'check-boundaries.config.json');

// Static import, over the whole file (multi-line imports included:
// [^'"] matches newlines). Matches `import ... from 'x'`, `import 'x'`,
// and `import x from 'x'`; the specifier is capture group 1.
const STATIC_IMPORT_RE = /import\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;
const DYNAMIC_IMPORT_RE = /\bimport\s*\(/g;
const REQUIRE_RE = /\brequire\s*\(/g;

function fail(message) {
  process.stdout.write(`${SCRIPT_NAME}: FAIL — ${message}\n`);
  process.exit(1);
}

function loadConfig() {
  let raw;
  try {
    raw = fs.readFileSync(CONFIG_PATH, 'utf8');
  } catch {
    fail('config missing');
  }
  let config;
  try {
    config = JSON.parse(raw);
  } catch {
    fail('config is not valid JSON');
  }
  return config;
}

// Strip // and /* */ comments, replacing comment characters with spaces
// so line numbers (counted by \n) stay exact. String literals (' " `,
// with backslash escapes) are respected, so a // inside a string is not
// treated as a comment start.
function stripComments(source) {
  const out = source.split('');
  let i = 0;
  const n = source.length;
  while (i < n) {
    const c = source[i];
    if (c === "'" || c === '"' || c === '`') {
      const quote = c;
      i += 1;
      while (i < n) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i += 1;
          break;
        }
        // Template literals may span lines; any other string ends at \n
        // (an unterminated string is a syntax error, not our problem).
        if (source[i] === '\n' && quote !== '`') break;
        i += 1;
      }
      continue;
    }
    if (c === '/' && source[i + 1] === '/') {
      while (i < n && source[i] !== '\n') {
        out[i] = ' ';
        i += 1;
      }
      continue;
    }
    if (c === '/' && source[i + 1] === '*') {
      out[i] = ' ';
      out[i + 1] = ' ';
      i += 2;
      while (i < n && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] !== '\n') out[i] = ' ';
        i += 1;
      }
      if (i < n) {
        out[i] = ' ';
        out[i + 1] = ' ';
        i += 2;
      }
      continue;
    }
    i += 1;
  }
  return out.join('');
}

function lineOf(source, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (source[i] === '\n') line += 1;
  }
  return line;
}

// Expand one scope entry to { pattern, files }: exact files map to
// themselves; a single `*` glob maps to the matching files in its
// directory (prefix + suffix around the star), sorted.
function expandScope(scopePatterns) {
  const out = []; // { pattern, file }
  for (const pattern of scopePatterns) {
    if (!pattern.includes('*')) {
      const abs = path.join(REPO_ROOT, pattern);
      if (!fs.existsSync(abs)) fail(`missing scope file: ${pattern}`);
      out.push({ pattern, file: pattern });
      continue;
    }
    const dir = path.dirname(pattern);
    const base = path.basename(pattern);
    const star = base.indexOf('*');
    const prefix = base.slice(0, star);
    const suffix = base.slice(star + 1);
    const absDir = path.join(REPO_ROOT, dir);
    if (!fs.existsSync(absDir)) fail(`missing scope file: ${pattern}`);
    for (const entry of fs.readdirSync(absDir).sort()) {
      if (entry.startsWith(prefix) && entry.endsWith(suffix)) {
        out.push({ pattern, file: path.posix.join(dir, entry) });
      }
    }
  }
  out.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  return out;
}

function normalizeSpecifier(spec) {
  return spec.startsWith('node:') ? spec.slice('node:'.length) : spec;
}

function isRelative(spec) {
  return spec.startsWith('./') || spec.startsWith('../');
}

// Resolve a relative specifier to a repo-relative posix path.
function resolveRelative(fromRel, spec) {
  const fromDir = path.posix.dirname(fromRel);
  return path.posix.normalize(path.posix.join(fromDir, spec));
}

function appliesTo(rule, cls) {
  const list = Array.isArray(rule.appliesTo) ? rule.appliesTo : [rule.appliesTo];
  return list.includes(cls);
}

function main() {
  const config = loadConfig();
  const rules = config.rules ?? [];
  const allowlist = config.allowlist ?? {};
  const bannedEverywhere = config.bannedEverywhere ?? [];
  const boundariesDoc = config.boundariesDoc ?? 'docs/boundaries.md';
  const scope = config.scope ?? [];

  // Config validation: every scope class needs a rule, and every
  // allowlist key must be a scope class. A misconfigured guardrail
  // fails loudly instead of silently checking nothing.
  for (const cls of scope) {
    if (!rules.some((r) => appliesTo(r, cls))) {
      fail(`no rule applies to scope class: ${cls}`);
    }
  }
  for (const cls of Object.keys(allowlist)) {
    if (!scope.includes(cls)) {
      fail(`allowlist key is not a scope class: ${cls}`);
    }
  }
  const scopeRule = rules.find((r) => appliesTo(r, 'scope')) ?? null;

  const scopeFiles = expandScope(scope);

  const violations = []; // { file, line, text }
  let importCount = 0;

  const ruleForClass = (cls) => rules.find((r) => appliesTo(r, cls)) ?? scopeRule;

  const violationText = (ruleId, file, line, message) => {
    const rule = rules.find((r) => r.id === ruleId);
    const desc = rule ? rule.description : '';
    const suffix = desc
      ? desc.endsWith(')')
        ? ` — ${desc.slice(0, -1)}; see ${boundariesDoc} ${ruleId})`
        : ` — ${desc} (see ${boundariesDoc} ${ruleId})`
      : '';
    return `BOUNDARY VIOLATION [${ruleId}] ${file}:${line}: ${message}${suffix}`;
  };

  const addViolation = (ruleId, file, line, message) => {
    violations.push({ file, line, text: violationText(ruleId, file, line, message) });
  };

  const isBanned = (spec) => {
    const normalized = normalizeSpecifier(spec);
    for (const banned of bannedEverywhere) {
      if (banned === 'import()' || banned === 'require()') continue;
      if (banned === '*.json') {
        if (normalized.endsWith('.json')) return banned;
        continue;
      }
      // Prefix bans such as "reference/": match the specifier itself or
      // any path segment of a relative specifier (./reference/x).
      if (
        normalized.includes(banned) ||
        normalized.startsWith(`./${banned}`) ||
        normalized.startsWith(`../${banned}`)
      ) {
        return banned;
      }
    }
    return null;
  };

  const allowlistAllows = (cls, relPath, spec) => {
    const entries = allowlist[cls] ?? [];
    const normalized = normalizeSpecifier(spec);
    for (const entry of entries) {
      const entrySpec = typeof entry === 'string' ? entry : entry.specifier;
      // Pattern "../lib/*.mjs": prefix + suffix around a single *.
      let matches = false;
      if (entrySpec.includes('*')) {
        const star = entrySpec.indexOf('*');
        const prefix = normalizeSpecifier(entrySpec.slice(0, star));
        const suffix = entrySpec.slice(star + 1);
        matches = normalized.startsWith(prefix) && normalized.endsWith(suffix);
      } else {
        matches = normalizeSpecifier(entrySpec) === normalized;
      }
      if (!matches) continue;
      // Optional per-file restriction (e.g. a dep allowed in one test
      // file only).
      if (entry.files && !entry.files.includes(relPath)) continue;
      return true;
    }
    return false;
  };

  const banDynamic = (marker) => bannedEverywhere.includes(marker);

  for (const { pattern: cls, file: relPath } of scopeFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    const source = fs.readFileSync(absPath, 'utf8');
    const clean = stripComments(source);
    const rule = ruleForClass(cls);
    const ruleId = rule ? rule.id : 'R?';
    const scopeRuleId = scopeRule ? scopeRule.id : ruleId;

    if (banDynamic('import()')) {
      for (const match of clean.matchAll(DYNAMIC_IMPORT_RE)) {
        addViolation(scopeRuleId, relPath, lineOf(clean, match.index), '"import()" is not allowed here');
      }
    }
    if (banDynamic('require()')) {
      for (const match of clean.matchAll(REQUIRE_RE)) {
        addViolation(scopeRuleId, relPath, lineOf(clean, match.index), '"require()" is not allowed here');
      }
    }
    for (const match of clean.matchAll(STATIC_IMPORT_RE)) {
      const spec = match[1];
      const line = lineOf(clean, match.index);
      importCount += 1;

      const banned = isBanned(spec);
      if (banned) {
        addViolation(scopeRuleId, relPath, line, `"${spec}" is not allowed here`);
        continue;
      }

      if (isRelative(spec)) {
        const resolved = resolveRelative(relPath, spec);
        const targetAbs = path.join(REPO_ROOT, resolved);
        if (!fs.existsSync(targetAbs)) {
          violations.push({
            file: relPath,
            line,
            text: violationText(ruleId, relPath, line, `"${spec}" is an unresolved relative import`),
          });
          continue;
        }
      }

      if (!allowlistAllows(cls, relPath, spec)) {
        addViolation(ruleId, relPath, line, `"${spec}" is not allowed here`);
      }
    }
  }

  violations.sort((a, b) => {
    if (a.file !== b.file) return a.file < b.file ? -1 : 1;
    return a.line - b.line;
  });

  if (violations.length > 0) {
    for (const v of violations) process.stdout.write(`${v.text}\n`);
    process.stdout.write(
      `${SCRIPT_NAME}: FAIL — ${violations.length} violation(s) in ${scopeFiles.length} file(s), ${importCount} import(s) checked\n`,
    );
    process.exit(1);
  }
  process.stdout.write(
    `${SCRIPT_NAME}: OK — ${scopeFiles.length} file(s), ${importCount} import(s) checked, 0 violations\n`,
  );
}

main();
