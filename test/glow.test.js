const test = require("node:test"), assert = require("node:assert");
const { render, THEMES } = require("../skills/repo-glowup/scripts/glow.js");
const spec = { hero: { title: "My tool", tagline: "Does one thing well", chips: ["MIT"] }, terminal: { lines: ["$ my-tool", "done"] },
  steps: [{ title: "One", text: "first" }, { title: "Two", text: "second" }], chart: { title: "Speed", bars: [{ label: "a", value: 3 }, { label: "b", value: 0 }] } };
test("draws the four graphics in every theme", () => { for (const theme of Object.keys(THEMES)) assert.equal(Object.keys(render({ ...spec, theme })).length, 4); });
test("markup in text stays text", () => { const s = render({ hero: { title: "<script>x", tagline: 'a & "b"' } })["glow-hero.svg"]; assert.ok(!s.includes("<script>")); assert.ok(s.includes("&lt;script&gt;")); assert.ok(s.includes("&amp;")); });
test("no external requests", () => { for (const s of Object.values(render(spec))) assert.ok(!/href=|@import|url\(\s*['"]?http/.test(s)); });
test("text that cannot fit is refused", () => assert.throws(() => render({ hero: { title: "W".repeat(60), tagline: "t" } }), /too long/));
test("bad input is refused", () => { assert.throws(() => render({}), /Nothing to draw/); assert.throws(() => render({ theme: "__proto__", hero: spec.hero }), /Unknown theme/); assert.throws(() => render({ chart: { title: "t", bars: [{ label: "a", value: "9" }] } }), /must be a number/); });
