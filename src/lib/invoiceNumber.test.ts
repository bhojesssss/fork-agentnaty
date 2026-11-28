import { test } from "node:test";
import assert from "node:assert/strict";
import { nextInvoiceNumber } from "./invoiceNumber.ts";

const nov = new Date(2026, 10, 24);

test("starts at 001 in a month with no invoices", () => {
  assert.equal(nextInvoiceNumber([], nov), "INV-202611-001");
  assert.equal(nextInvoiceNumber(["INV-202610-014"], nov), "INV-202611-001");
});

test("goes one past the highest of this month, ignoring hand-typed numbers", () => {
  assert.equal(nextInvoiceNumber(["INV-202611-014", "INV-202611-009", "INV-202611-abc", "custom-7"], nov), "INV-202611-015");
});
