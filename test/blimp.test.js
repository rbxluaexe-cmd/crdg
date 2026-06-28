import assert from "node:assert/strict";
import { computeBlimpStatus } from "../src/blimp.js";
import * as blimpCommand from "../src/commands/blimp.js";
import * as whoamiCommand from "../src/commands/whoami.js";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

// Real Unix seconds for a given EDT (fixed UTC-4) wall-clock time.
const edtUnix = (y, mo, d, h, mi) => Date.UTC(y, mo, d, h + 4, mi, 0) / 1000;

console.log("computeBlimpStatus:");

check("active during Blimp 3 (14:05 EDT)", () => {
  const now = new Date(Date.UTC(2026, 5, 28, 18, 5)); // 14:05 EDT
  const status = computeBlimpStatus(now);
  assert.equal(status.active, true);
  assert.equal(status.label, "Blimp 3");
  assert.equal(status.targetUnix, edtUnix(2026, 5, 28, 14, 15)); // departs 14:15
});

check("waiting before Blimp 2 (03:00 EDT)", () => {
  const now = new Date(Date.UTC(2026, 5, 28, 7, 0)); // 03:00 EDT
  const status = computeBlimpStatus(now);
  assert.equal(status.active, false);
  assert.equal(status.label, "Blimp 2");
  assert.equal(status.targetUnix, edtUnix(2026, 5, 28, 7, 10)); // arrives 07:10
});

check("wraps to next day after the last window (21:00 EDT)", () => {
  const now = new Date(Date.UTC(2026, 5, 29, 1, 0)); // 21:00 EDT on Jun 28
  const status = computeBlimpStatus(now);
  assert.equal(status.active, false);
  assert.equal(status.label, "Blimp 1");
  assert.equal(status.targetUnix, edtUnix(2026, 5, 29, 2, 0)); // arrives 02:00 next day
});

check("schedule lists all 4 windows and marks exactly one focus", () => {
  const status = computeBlimpStatus(new Date(Date.UTC(2026, 5, 28, 7, 0)));
  assert.equal(status.schedule.length, 4);
  assert.equal(status.schedule.filter((w) => w.current).length, 1);
});

console.log("\ncommand definitions:");

check("commands declare user + guild install and all contexts", () => {
  for (const command of [blimpCommand.data, whoamiCommand.data]) {
    assert.deepEqual(command.integration_types, [0, 1]);
    assert.deepEqual(command.contexts, [0, 1, 2]);
    assert.equal(command.type, 1);
    assert.equal(typeof command.name, "string");
    assert.ok(command.description.length > 0);
  }
});

console.log(`\n${passed} checks passed.`);
