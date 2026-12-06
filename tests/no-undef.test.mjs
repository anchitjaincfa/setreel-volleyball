import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");

test("action handlers do not reference removed or unbound identifiers", () => {
  const forbidden = [
    { pattern: /\bpub\s*\(/, label: "removed pub helper" },
    { pattern: /if\(a==="discard"\)\{[^}]*\bunpublishClip\(c\)/, label: "unbound discard clip" },
    { pattern: /\bencode\(pub\(/, label: "stale public encoder" }
  ];
  for (const check of forbidden) {
    assert.equal(check.pattern.test(source), false, check.label);
  }
  for (const required of ["publicProjection", "validPublic", "canPublish", "canAct", "shareCache"]) {
    assert.match(source, new RegExp("\\\\b" + required + "\\\\b"), required + " must be declared");
  }
});
