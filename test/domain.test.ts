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

test("stored snapshots reject malformed state", () => {
  assert.ok(d.savedState.safeParse(d.initial).success);
  assert.equal(d.savedState.safeParse({}).success, false);
});

test("a contiguous burst processes every threshold crossing in order", () => {
  const s = d.apply(
    d.initial,
    { type: "batch", zone: 1, firstTick: 49, values: [7, 8, 5, 5, 8, 8, 4, 5] },
    1,
  );
  assert.equal(s.sensors[1].tick, 56);
  assert.equal(new Set(s.incidents.map((i) => i.id)).size, 3);
  assert.deepEqual(
    s.incidents.slice(0, 2).map((e) => [e.start, e.end]),
    [
      [54, 56],
      [50, 52],
    ],
  );
  assert.equal(d.measure(s, 1).longest, 2);
  assert.match(d.samplesCSV(s, 1), /Packing B,56,5$/);
});
test("batch ingestion rejects missing ticks, duplicates and bad values", () => {
  for (const firstTick of [48, 50])
    assert.throws(() =>
      d.apply(
        d.initial,
        { type: "batch", zone: 1, firstTick, values: [5, 7] },
        1,
      ),
    );
  assert.equal(
    d.schema.safeParse({
      type: "batch",
      zone: 0,
      firstTick: 49,
      values: [4, 51],
    }).success,
    false,
  );
});
