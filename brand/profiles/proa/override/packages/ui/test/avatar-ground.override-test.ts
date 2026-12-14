import { describe, expect, test } from "bun:test";
import { bodyTones, EYE_COLOR } from "../src/agent/engine.js";
import { drawLive, type LiveAgent } from "../src/agent/live";

/**
 * Proa: Timo (brand agent/proa-agent.js) draws its accessories and its sleep with strokes, not upstream's pixel cells,
 * so what upstream counts cell by cell here is read as the inks the live loop sets for one agent on a page of `theme`.
 */
function inks(look: Partial<ReturnType<LiveAgent["look"]>>, theme: "light" | "dark") {
  const set = new Set<string>();
  const pen: Record<string | symbol, unknown> = {};
  const ctx = new Proxy(pen, {
    get: (o, k) => (k in o ? o[k] : () => {}),
    set: (o, k, v) => {
      if (k === "fillStyle" || k === "strokeStyle") set.add(String(v));
      o[k] = v;
      return true;
    },
  });
  const page = { getAttribute: () => theme };
  const agent = {
    canvas: { width: 0, height: 0, getContext: () => ctx },
    box: { clientWidth: 56, closest: (selector: string) => (selector === "[data-theme]" ? page : null) },
    look: () => ({ state: "idle" as const, seed: 0, color: "violet" as const, ...look }),
  } as unknown as LiveAgent;
  const observer = globalThis.ResizeObserver;
  Reflect.deleteProperty(globalThis, "ResizeObserver");
  try {
    drawLive(agent, 0);
  } finally {
    if (observer) globalThis.ResizeObserver = observer;
  }
  return set;
}

describe("an agent standing on its own ground", () => {
  test("asleep, its sleep's outline takes the ground's ink, not the page's", () => {
    const deep = bodyTones("violet")[0] ?? EYE_COLOR;
    expect(inks({ state: "sleeping", ground: "dark" }, "light").has(EYE_COLOR)).toBe(true);
    expect(inks({ state: "sleeping", ground: "light" }, "dark").has(deep)).toBe(true);
  });

  test("whatever it wears, on either ground, the live loop draws it", () => {
    for (const ground of ["light", "dark"] as const)
      for (const state of ["idle", "sleeping"] as const)
        expect(
          inks({ accessory: "headset", ground, state }, ground === "dark" ? "light" : "dark").size,
        ).toBeGreaterThan(0);
  });
});
