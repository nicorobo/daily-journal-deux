import { useLiveQuery } from "dexie-react-hooks";
import { localDb } from "@/db/dexie.js";
import type { Activity } from "react-activity-calendar";

function fillDateRange(
  counts: Record<string, number>,
  start: string,
  end: string
): Activity[] {
  const activities: Activity[] = [];
  const current = new Date(start + "T00:00:00");
  const endDate = new Date(end + "T00:00:00");

  while (current <= endDate) {
    const date = current.toISOString().slice(0, 10);
    const count = counts[date] ?? 0;
    activities.push({
      date,
      count,
      level: (Math.min(4, count === 0 ? 0 : Math.ceil(count / 2))) as
        | 0
        | 1
        | 2
        | 3
        | 4,
    });
    current.setDate(current.getDate() + 1);
  }

  return activities;
}

export function useContributionData(): Activity[] {
  const entries = useLiveQuery(
    () => localDb.entries.filter((e) => e.deletedAt === null).toArray(),
    [],
    []
  );

  // Count entries per date
  const counts: Record<string, number> = {};
  for (const entry of entries ?? []) {
    counts[entry.entryDate] = (counts[entry.entryDate] ?? 0) + 1;
  }

  // Always show the past year up to today
  const today = new Date();
  const yearAgo = new Date(today);
  yearAgo.setFullYear(yearAgo.getFullYear() - 1);
  yearAgo.setDate(yearAgo.getDate() + 1); // start day after one year ago

  const start = yearAgo.toISOString().slice(0, 10);
  const end = today.toISOString().slice(0, 10);

  return fillDateRange(counts, start, end);
}
