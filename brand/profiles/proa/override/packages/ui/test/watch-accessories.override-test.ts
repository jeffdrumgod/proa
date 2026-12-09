import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Proa: the Apple Watch app (ADR 0279) draws agents itself in SwiftUI, with the upstream's accessories and colors,
 * not Timo's (agent/proa-agent.js). Until the watch draws Timo, the Proa build leaves the watch app out of the iPhone
 * app (brand.json patch "watch: no Apple Watch app in the Proa build"), so its Swift copy needs no check against the
 * engine here.
 */
const config = readFileSync(join(import.meta.dir, "..", "..", "..", "apps/mobile/app.config.ts"), "utf8");

test("the Proa build has no Apple Watch app", () => {
  expect(config).not.toContain('"./plugins/with-watch-app"');
});
