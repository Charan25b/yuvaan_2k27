"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { ABOUT, applyEdits, applyValues, PAGES, swapText, type SiteEdits } from "@/lib/content/edits";
import { PAGE_TEXT, type PageId } from "@/lib/data/pageText";

const EditsContext = createContext<SiteEdits>({});
export const CopyScope = createContext("");
const none: Record<string, string> = {};

export function ContentProvider({ edits, children }: { edits: SiteEdits; children: ReactNode }) {
  return <EditsContext value={edits}>{children}</EditsContext>;
}

export function useItems<T extends { id: string }>(collection: string, defaults: readonly T[]): T[] {
  const edits = useContext(EditsContext)[collection];
  return useMemo(() => applyEdits(defaults, edits), [defaults, edits]);
}

export function usePage<K extends PageId>(page: K): (typeof PAGE_TEXT)[K] {
  const values = useContext(EditsContext)[PAGES]?.items[page];
  return useMemo(() => applyValues(PAGE_TEXT[page], values), [page, values]);
}

function useWords() {
  const scope = useContext(CopyScope);
  return (useContext(EditsContext)[ABOUT]?.items[scope] ?? none) as Record<string, string>;
}

export function useSay() {
  const words = useWords();
  return (text: string) => swapText(text, words);
}

export function useCopy<T>(value: T): T {
  const words = useWords();
  return useMemo(() => swapText(value, words), [value, words]);
}
