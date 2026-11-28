// Checks the public project form before anything is stored.

const LIMITS = { name: 120, email: 200, company: 160, service: 80, budget: 80, message: 5000 } as const;
type Field = keyof typeof LIMITS;

export type InquiryInput = Record<Field, string>;

export function validateInquiry(body: unknown): { ok: true; value: InquiryInput } | { ok: false; errors: Partial<Record<Field, string>> } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const value = {} as InquiryInput;
  const errors: Partial<Record<Field, string>> = {};
  for (const f of Object.keys(LIMITS) as Field[]) {
    const v = typeof b[f] === "string" ? (b[f] as string).trim() : "";
    if (v.length > LIMITS[f]) errors[f] = `Keep this under ${LIMITS[f]} characters.`;
    value[f] = v;
  }
  if (!value.name) errors.name = "Tell us your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) errors.email = "Enter an email address we can reply to.";
  if (value.message.length < 10) errors.message = "Tell us a little about the project.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}
