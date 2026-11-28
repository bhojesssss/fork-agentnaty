/** Next free invoice number for this month: INV-YYYYMM-NNN, one past the highest already saved. */
export function nextInvoiceNumber(saved: string[], now = new Date()): string {
  const prefix = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}-`;
  const highest = saved
    .filter((n) => n.startsWith(prefix))
    .map((n) => Number(n.slice(prefix.length)))
    .filter(Number.isInteger)
    .reduce((a, b) => Math.max(a, b), 0);
  return prefix + String(highest + 1).padStart(3, "0");
}
