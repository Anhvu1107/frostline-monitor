import { z } from "zod";

export const zones = ["Produce A", "Packing B", "Transit C"];
export type Incident = {
  id: number;
  zone: number;
  start: number;
  end?: number;
  ack: boolean;
};
export type State = {
  sensors: { tick: number; values: number[] }[];
  incidents: Incident[];
};
export const initial: State = {
  sensors: zones.map((_, i) => ({
    tick: 48,
    values: Array.from({ length: 48 }, (_, j) =>
      i === 0 && j > 44
        ? Number((6 + (j - 45) * 0.6).toFixed(1))
        : Math.round(
            10 *
              (3.7 +
                0.6 * Math.sin(j * 0.52 + i) +
                0.45 * Math.cos(j * 1.24 + i) +
                i * 0.35),
          ) / 10,
    ),
  })),
  incidents: [{ zone: 0, id: 0, start: 47, ack: false }],
};
export const schema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("sample"),
    zone: z.int().min(0).max(2),
    value: z.number().min(-50).max(50),
  }),
  z.strictObject({ type: z.literal("ack"), id: z.int().nonnegative() }),
]);
export function apply(
  s: State,
  a: z.infer<typeof schema>,
  revision: number,
): State {
  const next = structuredClone(s);
  if (a.type === "ack") {
    const event = next.incidents.find((e) => e.id === a.id);
    if (!event || event.ack)
      throw new RangeError("No unacknowledged incident with that ID.");
    event.ack = true;
    return next;
  }
  const sensor = next.sensors[a.zone];
  sensor.tick++;
  sensor.values = [...sensor.values.slice(-47), a.value];
  const open = next.incidents.find((i) => i.zone === a.zone && !i.end);
  const pair = sensor.values.slice(-2);
  // Separate activation and recovery bands prevent a noisy sensor from flapping.
  if (open && pair.every((x) => x <= 5)) open.end = sensor.tick;
  if (!open && pair.every((x) => x > 6))
    next.incidents.unshift({
      id: revision,
      zone: a.zone,
      start: sensor.tick,
      ack: false,
    });
  return next;
}
export const report = (s: State) =>
  s.sensors.map(({ values, tick }, zone) => ({
    zone: zones[zone],
    tick,
    current: values.at(-1)!,
    mean: values.reduce((x, y) => x + y, 0) / values.length,
    peak: Math.max(...values),
    open: s.incidents.some((i) => i.zone === zone && !i.end),
  }));
