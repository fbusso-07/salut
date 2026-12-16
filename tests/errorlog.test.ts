import { test } from "node:test";
import assert from "node:assert/strict";
import { safePath } from "../src/lib/safePath";

test("safePath masks surprise tokens and drops query strings", () => {
  assert.equal(safePath("/surprise/abc123def456/ticket?x=1"), "/surprise/•••/ticket");
  assert.equal(safePath("/g/73ur6tc2?paid=1"), "/g/73ur6tc2");
});
