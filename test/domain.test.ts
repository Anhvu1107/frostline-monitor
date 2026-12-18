import { test } from "node:test";
import assert from "node:assert/strict";
import * as d from "../src/domain";

const add = (s: d.State, value: number, n = 1) =>
  d.apply(s, { type: "sample", zone: 1, value }, n);
test("a spike on its own is ignored", () =>
  assert.equal(d.report(add(add(d.initial, 8), 4))[1].open, false));
test("hysteresis requires two cool readings, independent of acknowledgement", () => {
  const hot = add(add(d.initial, 7), 7, 2);
  const seen = d.apply(hot, { type: "ack", id: 2 }, 3);
  assert.equal(d.report(seen)[1].open, true);
  const almost = add(add(seen, 5.1), 5);
  assert.equal(d.report(almost)[1].open, true);
  assert.equal(d.report(add(almost, 5))[1].open, false);
});
test("bounds the sample window and isolates sensor histories", () => {
  const s = add(d.initial, 4);
  assert.equal(s.sensors[1].values.length, 48);
  assert.deepEqual(s.sensors[0], d.initial.sensors[0]);
});
