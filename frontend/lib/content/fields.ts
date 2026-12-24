export type FieldKind = "text" | "long" | "select" | "color" | "image" | "list" | "email" | "link" | "toggle";
export type Field = {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  max?: number;
  hint?: string;
  half?: boolean;
  options?: readonly { value: string; label: string }[];
  each?: "email" | "phone";
  builtIn?: string;
};
export type Cleaned = { ok: true; values: Record<string, unknown> } | { ok: false; field: string; error: string };

const email = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
const phone = /^\+?[\d\s()-]{6,24}$/;
const control = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
const tidy = (value: unknown) => (typeof value === "string" ? value.replace(control, "").replace(/\r\n?/g, "\n").trim() : "");

export function isWebLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export const isEmail = (value: string) => value.length <= 254 && email.test(value);
export const isSitePath = (value: string) => /^\/(?!\/)[\w\-./% ]+$/.test(value) && !value.includes("..");

export function cleanFields(fields: readonly Field[], input: unknown): Cleaned {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const values: Record<string, unknown> = {};
  for (const field of fields) {
    const fail = (error: string): Cleaned => ({ ok: false, field: field.key, error });
    const limit = field.max ?? (field.kind === "long" ? 2000 : 200);
    if (field.kind === "toggle") {
      values[field.key] = source[field.key] === true;
      continue;
    }
    if (field.kind === "list") {
      const raw = source[field.key];
      const list = (Array.isArray(raw) ? raw : []).map(tidy).filter(Boolean);
      if (list.length > 60) return fail(`${field.label} can have up to 60 lines.`);
      if (list.some((line) => line.length > 500)) return fail(`Keep each line in ${field.label} under 500 characters.`);
      const wrong = list.find((line) => (field.each === "email" && !isEmail(line)) || (field.each === "phone" && !phone.test(line)));
      if (wrong) return fail(`“${wrong}” is not a valid ${field.each === "email" ? "email address" : "phone number"}.`);
      if (field.required && !list.length) return fail(`Fill in ${field.label}.`);
      values[field.key] = list;
      continue;
    }
    if (field.kind === "image") {
      const image = source[field.key];
      const src = typeof image === "string" ? image : tidy((image as { src?: unknown } | null)?.src);
      if (!src) {
        if (field.required) return fail(`Add ${field.label}.`);
        values[field.key] = "";
        continue;
      }
      if (!isSitePath(src)) return fail(`${field.label} has to be an uploaded picture.`);
      values[field.key] = src;
      continue;
    }
    const value = field.kind === "long" ? tidy(source[field.key]) : tidy(source[field.key]).replace(/\s*\n\s*/g, " ");
    if (!value && field.required) return fail(`Fill in ${field.label}.`);
    if (value.length > limit) return fail(`${field.label} can be up to ${limit} characters.`);
    if (value && field.kind === "email" && !isEmail(value)) return fail("Enter a valid email address.");
    if (value && field.kind === "link" && !isWebLink(value)) return fail(`${field.label} must start with https://`);
    if (value && field.kind === "color" && !/^#[0-9a-f]{6}$/i.test(value)) return fail(`${field.label} must be a colour like #ffd43b.`);
    if (field.kind === "select" && value && !field.options?.some((option) => option.value === value)) return fail(`Choose an option for ${field.label}.`);
    values[field.key] = value;
  }
  return { ok: true, values };
}
