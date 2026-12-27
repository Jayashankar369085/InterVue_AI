import test from "node:test";
import assert from "node:assert/strict";
import { resumeStart, radarPoint } from "../src/lib/studio.ts";

test("paused time is excluded from elapsed time", () => {
  const start = resumeStart(1000, 6000, 16000);
  assert.equal(16000 - start, 5000);
  assert.equal(resumeStart(1000, 6000, 5000), 1000);
});

test("radar points stay within the chart and use the score scale", () => {
  assert.deepEqual(radarPoint(0, 4, 0), [120, 120]);
  assert.deepEqual(radarPoint(0, 4, 1), [120, 32]);
  assert.deepEqual(radarPoint(0, 4, 2), [120, 32]);
  for (let i = 0; i < 6; i++) {
    const [x, y] = radarPoint(i, 6, .5);
    assert.ok(Math.abs(Math.hypot(x - 120, y - 120) - 44) < 1e-8);
  }
});
