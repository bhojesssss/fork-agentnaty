import { test } from "node:test";
import assert from "node:assert/strict";
import { validateInquiry } from "./validate.ts";

test("accepts a normal inquiry and trims it", () => {
  const r = validateInquiry({ name: " Rina ", email: "rina@kopisenja.id", message: "We need a menu site for two shops." });
  assert.equal(r.ok, true);
  if (r.ok) { assert.equal(r.value.name, "Rina"); assert.equal(r.value.company, ""); }
});

test("rejects missing name, bad email, short message and oversized fields", () => {
  const r = validateInquiry({ name: "", email: "nope", message: "hi", company: "x".repeat(200) });
  assert.equal(r.ok, false);
  if (!r.ok) assert.deepEqual(Object.keys(r.errors).sort(), ["company", "email", "message", "name"]);
});

test("ignores non-string values and junk bodies", () => {
  assert.equal(validateInquiry(null).ok, false);
  const r = validateInquiry({ name: { $ne: 1 }, email: ["a@b.co"], message: 42 });
  assert.equal(r.ok, false);
});
