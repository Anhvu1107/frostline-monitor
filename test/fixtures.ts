import type { apply } from "../src/domain";
type Action = Parameters<typeof apply>[1];
export const example: Action = { type: "sample", zone: 0, value: 4.2 };
export const rejected: Action = { type: "ack", id: 42 };
