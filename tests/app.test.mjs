import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { SEED, POSITIONS, CONTACT } = require("../app.js");

test("seed uses unique valid jerseys, positions, and recruiting grad years", () => {
  const jerseys = SEED.athletes.map((a) => a.jersey);
  assert.equal(new Set(jerseys).size, jerseys.length);
  for (const athlete of SEED.athletes) {
    assert.ok(Number.isInteger(athlete.jersey) && athlete.jersey >= 0 && athlete.jersey <= 99);
    assert.ok(POSITIONS.includes(athlete.position));
    assert.ok(athlete.gradYear >= 2027 && athlete.gradYear <= 2031);
  }
});

test("public-facing athlete seed has no private contact fields", () => {
  const forbiddenKeys = ["email", "phone", "address", "birthDate", "guardianEmail", "guardianPhone"];
  let checked = 0;
  for (const athlete of SEED.athletes) {
    checked += 1;
    for (const key of forbiddenKeys) assert.equal(Object.hasOwn(athlete, key), false);
    assert.equal(CONTACT.test(athlete.bio), false);
  }
  assert.ok(checked > 0, "privacy tripwire must inspect seeded athletes");
});

test("volleyball clip assignments are plausible", () => {
  const libero = SEED.athletes.find((a) => a.position === "L");
  const setter = SEED.athletes.find((a) => a.position === "S");
  const byAthlete = (athlete) => SEED.clips.filter((c) => c.athleteId === athlete.id);
  assert.ok(byAthlete(libero).every((c) => !/block|attack|kill/i.test(c.label)));
  assert.ok(byAthlete(setter).filter((c) => /set|dump/i.test(c.label)).length >= 1);
});

test("there is a zero-clip athlete and a low-confidence decision tray", () => {
  assert.ok(SEED.athletes.some((a) => a.clipIds.length === 0));
  const tray = SEED.clips.filter((c) => c.athleteId === null);
  assert.ok(tray.length >= 4);
  assert.ok(tray.every((c) => c.confidence < 70));
});

test("demo includes ready, processing, and failed states", () => {
  const statuses = new Set(SEED.games.map((g) => g.status));
  assert.ok(statuses.has("needs-review"));
  assert.ok(statuses.has("processing"));
  assert.ok(statuses.has("failed"));
});

test("source enforces upload privacy and publishing gates", () => {
  const source = fs.readFileSync(require.resolve("../app.js"), "utf8");
  assert.match(source, /No video bytes were read or sent/);
  assert.match(source, /mediaRelease&&x\.guardian/);
  assert.match(source, /noindex,nofollow,noarchive/);
  assert.match(source, /#profile=/);
  assert.doesNotMatch(source, /FileReader|fetch\s*\(|XMLHttpRequest/);
});
