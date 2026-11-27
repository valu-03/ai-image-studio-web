// Recent prompts, kept in this browser only. Each keeps the form that made it,
// so clicking one puts every choice back.
import type { Shot } from "./api";

export type Saved = {
  id: string;
  subject: string;
  prompt: string;
  score: number | null;
  created: number;
  shot: Shot;
};

const KEY = "aisw.prompts";
export const MAX_SAVED = 30;

export function loadSaved(): Saved[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? (raw as Saved[]) : [];
  } catch {
    return [];
  }
}

export function addSaved(list: Saved[], item: Saved): Saved[] {
  const next = [item, ...list.filter((s) => s.prompt !== item.prompt)].slice(0, MAX_SAVED);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the list still works for this visit.
  }
  return next;
}

export function restoreSaved(list: Saved[]): Saved[] {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage blocked: the list still works for this visit.
  }
  return list;
}

export function clearSaved(): Saved[] {
  localStorage.removeItem(KEY);
  return [];
}

export function when(created: number): string {
  return new Date(created).toLocaleString(undefined, {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}
