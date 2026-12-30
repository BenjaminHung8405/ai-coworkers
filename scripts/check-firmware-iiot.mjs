// scripts/check-firmware-iiot.mjs
// CI check: mandatory firmware skill/gate wiring cannot drift silently.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const fail = [];
const need = (rel, needles) => {
  const text = read(rel);
  for (const needle of needles) {
    if (!text.includes(needle)) fail.push(`${rel} missing: ${needle}`);
  }
};
const same = (a, b) => {
  if (read(a) !== read(b)) fail.push(`${a} differs from canonical ${b}`);
};
need('docs/skills/firmware-iiot/SKILL.md', [
  'name: firmware-iiot', 'Mandatory professional firmware/IIoT',
  'references/gate.md', 'references/process.md',
  'ai-coworkers/docs/gates/firmware-iiot.md', 'Precedence:',
  'false `N/A` is a bounce', 'QA + Reviewer explicitly accept',
]);
same('docs/skills/firmware-iiot/references/gate.md', 'docs/gates/firmware-iiot.md');
same('docs/skills/firmware-iiot/references/process.md', 'docs/references/firmware-iiot-process.md');
need('docs/gates/firmware-iiot.md', [
  'Mandatory process gate', 'Silent skip and false `N/A` are bounces',
  'explicit QA + Reviewer acceptance', 'field-release waiver needs Ben',
  'leader blocks', 'Not verified', 'bounce',
]);
need('docs/workflow.md', ['## Firmware', 'mandatory skill/checklist/evidence']);
need('templates/task.md', ['Firmware gate docs/gates/firmware-iiot.md']);
need('docs/gates/research-first.md', ['Firmware/IIoT: attestation cites', 'firmware-iiot/SKILL.md']);
need('docs/roles/ba.md', ['Firmware/IIoT: flag trigger+hazards']);
need('docs/roles/architect.md', ['Firmware/IIoT: freeze hazards']);
need('docs/roles/qa.md', ['Firmware: gate evidence missing=Not verified']);
need('docs/roles/reviewer.md', ['Firmware: gate proof missing=bounce']);
need('docs/catalog.md', ['mandatory-on-trigger non-core skill+gate', 'exempt pull-vet/delete lifecycle']);
need('docs/tooling.md', ['Mandatory-on-trigger non-core exception', 'outside the 7-core description sub-cap/H2']);
need('docs/principles.md', ['core/mandatory-trigger']);
need('scripts/mirror-manifest.json', ['"mandatorySkills"', '"firmware-iiot"', 'firmware-iiot/SKILL.md', 'firmware-iiot/references/gate.md', 'firmware-iiot/references/process.md']);
for (const rel of ['docs/skills/firmware-iiot/SKILL.md', 'docs/skills/firmware-iiot/references/gate.md', 'docs/skills/firmware-iiot/references/process.md']) {
  const text = read(rel);
  for (const match of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = match[1].split('#')[0];
    if (!target || /^[a-z]+:/i.test(target)) continue;
    const resolved = path.resolve(root, path.dirname(rel), target);
    if (!fs.existsSync(resolved)) fail.push(`${rel} broken link: ${match[1]}`);
  }
}
if (fail.length) {
  for (const item of fail) console.error(`check-firmware-iiot: FAIL — ${item}`);
  process.exit(1);
}
console.log('check-firmware-iiot: OK — skill, gate, reference copies, and wiring present');
