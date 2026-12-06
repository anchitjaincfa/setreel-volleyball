import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { SEED, POSITIONS, CONTACT, publicProjection, parseSnapshot, validPublic, validPublicText, canPublish, canAct } = require("../app.js");

const clone = () => JSON.parse(JSON.stringify(SEED));
const hashFor = (value) => "#profile=" + Buffer.from(JSON.stringify(value), "utf8").toString("base64url");

test("seed is volleyball-valid and privacy-safe", () => {
  assert.equal(new Set(SEED.athletes.map((a) => a.jersey)).size, SEED.athletes.length);
  assert.ok(SEED.athletes.some((a) => a.clipIds.length === 0));
  assert.ok(SEED.clips.filter((c) => c.athleteId === null && c.confidence < 70).length >= 4);
  for (const a of SEED.athletes) {
    assert.ok(POSITIONS.includes(a.position));
    assert.ok(a.jersey >= 0 && a.jersey <= 99);
    assert.ok(a.gradYear >= 2027 && a.gradYear <= 2031);
    for (const key of ["email","phone","address","birthDate","guardianEmail"]) assert.equal(Object.hasOwn(a,key), false);
  }
  const libero = SEED.athletes.find((a) => a.position === "L");
  assert.ok(SEED.clips.filter((c) => c.athleteId === libero.id).every((c) => !/block|attack|kill/i.test(c.label)));
});

test("public projection has one minimal allowlist", () => {
  const p = publicProjection(SEED.athletes[0], SEED);
  assert.deepEqual(Object.keys(p).sort(), ["bio","clips","club","coachEmail","coachName","gradYear","height","initials","jersey","name","position","team","title","token"].sort());
  assert.deepEqual(Object.keys(p.clips[0]).sort(), ["duration","label","time"]);
  assert.equal("city" in p, false);
  assert.equal("confidence" in p.clips[0], false);
  assert.equal("id" in p.clips[0], false);
});

test("strict snapshot accepts projection and rejects malicious or extra data", () => {
  const p = publicProjection(SEED.athletes[0], SEED);
  assert.deepEqual(parseSnapshot(hashFor(p), p.token), p);
  assert.equal(validPublic({...p, phone:"555-0101"}, p.token), false);
  assert.equal(parseSnapshot(hashFor({...p, bio:"Reach me at player@example.com"}), p.token), null);
  assert.equal(parseSnapshot(hashFor({...p, title:"<img src=x onerror=alert(1)>"}), p.token), null);
  assert.equal(parseSnapshot("#profile=not-base64", p.token), null);
  assert.equal(parseSnapshot(hashFor(p), "wrongtok"), null);
});

test("contact filter catches direct and obfuscated details", () => {
  for (const value of ["player@example.com","555-010-1234","4155550199","@player","https://example.com","player [at] mail.com","playerportfolio.com","find me on Instagram"]) {
    assert.equal(CONTACT.test(value), true, value);
  }
  assert.equal(CONTACT.test("great at serve receive"), false);
});

test("profile text validation is independent from reel readiness", () => {
  assert.equal(validPublicText("Spring Highlights", "Great at serve receive and transition offense."), true);
  assert.equal(validPublicText("Email player@example.com", "Strong outside."), false);
  assert.equal(validPublicText("Highlights", "<script>alert(1)</script>"), false);
  assert.equal(validPublicText("Highlights", ""), false);
});

test("publishing fails every missing gate", () => {
  const base = clone(), athlete = base.athletes[0];
  assert.equal(canPublish(athlete, base), true);
  athlete.mediaRelease = false; assert.equal(canPublish(athlete, base), false);
  athlete.mediaRelease = true; athlete.guardian = false; assert.equal(canPublish(athlete, base), false);
  athlete.guardian = true; base.games[0].released = false; assert.equal(canPublish(athlete, base), false);
  base.games[0].released = true; athlete.clipIds = []; assert.equal(canPublish(athlete, base), false);
});

test("role guards keep club and family mutations separate", () => {
  assert.equal(canAct("club","release","a1"), true);
  assert.equal(canAct("family","release","a1"), false);
  assert.equal(canAct("family","guardian","a1"), true);
  assert.equal(canAct("family","guardian","a2"), false);
  assert.equal(canAct("club","guardian","a1"), false);
});

test("boot and upload paths retain security tripwires", () => {
  const source = fs.readFileSync(require.resolve("../app.js"), "utf8");
  assert.match(source, /document\.createElement\("meta"\)/);
  assert.match(source, /No video bytes were read or sent/);
  assert.match(source, /noindex,nofollow,noarchive/);
  assert.match(source, /data-skip-app/);
  assert.match(source, /Self-contained demo links cannot be revoked/);
  assert.doesNotMatch(source, /FileReader|fetch\s*\(|XMLHttpRequest/);
  assert.doesNotMatch(source, /encode\(pub\(/);
  assert.doesNotMatch(source, /discard"\)\{unpublishClip\(c\)/);
  assert.match(source, /publicProjection\(x,state\)/);
  assert.match(source, /shareCache\.clear\(\)/);
  assert.match(source, /document\.getElementById\("app"\)/);
  assert.doesNotMatch(source, /querySelector\(l\.getAttribute\("href"\)\)/);
});
