import { localDb, type LocalEntry } from "./dexie.js";

export async function getEntriesByDate(date: string): Promise<LocalEntry[]> {
  const rows = await localDb.entries
    .where("entryDate")
    .equals(date)
    .filter((e) => e.deletedAt === null)
    .toArray();
  return rows.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAllActiveEntries(): Promise<LocalEntry[]> {
  return localDb.entries.filter((e) => e.deletedAt === null).toArray();
}

export async function getUnsyncedEntries(): Promise<LocalEntry[]> {
  // Entries where syncedAt is null OR syncedAt < updatedAt
  return localDb.entries
    .filter((e) => e.syncedAt === null || e.syncedAt < e.updatedAt)
    .toArray();
}

export async function upsertEntry(entry: LocalEntry): Promise<void> {
  await localDb.entries.put(entry);
}

export async function markSynced(ids: string[], syncedAt: number): Promise<void> {
  await localDb.entries.where("id").anyOf(ids).modify({ syncedAt });
}

export async function getMaxSortOrderForDate(date: string): Promise<number> {
  const entries = await getEntriesByDate(date);
  if (entries.length === 0) return 0;
  return Math.max(...entries.map((e) => e.sortOrder));
}
