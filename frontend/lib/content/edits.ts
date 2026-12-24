export type Values = Record<string, unknown>;
export type CollectionEdits = { order?: string[]; items: Record<string, Values | null> };
export type SiteEdits = Record<string, CollectionEdits>;

export const PAGES = "pages";
export const ABOUT = "about";

export function applyEdits<T extends { id: string }>(defaults: readonly T[], edits?: CollectionEdits): T[] {
  if (!edits) return defaults as T[];
  const { items, order } = edits;
  const known = new Set(defaults.map((item) => item.id));
  const merged = defaults
    .filter((item) => items[item.id] !== null)
    .map((item) => (items[item.id] ? { ...item, ...items[item.id], id: item.id } : item));
  for (const [id, values] of Object.entries(items)) {
    if (values && !known.has(id)) merged.push({ ...values, id } as T);
  }
  if (!order?.length) return merged;
  const place = new Map(order.map((id, i) => [id, i]));
  return merged
    .map((item, i) => ({ item, at: place.get(item.id) ?? order.length + i }))
    .sort((a, b) => a.at - b.at)
    .map(({ item }) => item);
}

export function applyValues<T extends object>(defaults: T, values?: Values | null): T {
  return values ? { ...defaults, ...values } : defaults;
}

export function swapText<T>(value: T, words: Record<string, string>): T {
  if (typeof value === "string") return (Object.hasOwn(words, value) ? words[value] : value) as T;
  if (Array.isArray(value)) return value.map((item) => swapText(item, words)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, swapText(item, words)])) as T;
  }
  return value;
}

export const ORDER = "$order";
export type EntryRow = { collection: string; id: string; data: Values | string[] | null; hidden: boolean; stamp: string };

export function toEdits(rows: EntryRow[]): SiteEdits {
  const edits: SiteEdits = {};
  for (const { collection, id, data, hidden } of rows) {
    if (collection === ORDER) {
      (edits[id] ??= { items: {} }).order = data as string[];
    } else if (hidden) {
      (edits[collection] ??= { items: {} }).items[id] = null;
    } else if (data) {
      (edits[collection] ??= { items: {} }).items[id] = data as Values;
    }
  }
  return edits;
}
