import type { LocalEntry } from "@/db/dexie.js";

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDateHeader(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (isoDate === todayISO()) return "Today";
  if (isoDate === yesterday.toISOString().slice(0, 10)) return "Yesterday";

  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

export function groupEntriesByDate(
  entries: LocalEntry[]
): Map<string, LocalEntry[]> {
  const map = new Map<string, LocalEntry[]>();
  for (const e of entries) {
    if (!map.has(e.entryDate)) map.set(e.entryDate, []);
    map.get(e.entryDate)!.push(e);
  }
  // Sort each group by sortOrder
  for (const [, group] of map) {
    group.sort((a, b) => a.sortOrder - b.sortOrder);
  }
  // Sort map by date descending
  return new Map([...map].sort((a, b) => b[0].localeCompare(a[0])));
}

/** Compute the midpoint sortOrder between two neighbours. */
export function midpointOrder(
  prev: number | undefined,
  next: number | undefined
): number {
  const lo = prev ?? 0;
  const hi = next ?? lo + 2;
  return (lo + hi) / 2;
}
