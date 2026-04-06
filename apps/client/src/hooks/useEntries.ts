import { useLiveQuery } from "dexie-react-hooks";
import { localDb, type LocalEntry } from "@/db/dexie.js";
import { getMaxSortOrderForDate, upsertEntry } from "@/db/operations.js";
import { generateId } from "@/utils/uuid.js";
import { groupEntriesByDate } from "@/utils/dates.js";

export function useEntries() {
  const allEntries = useLiveQuery(
    () => localDb.entries.filter((e) => e.deletedAt === null).toArray(),
    [],
    []
  );

  const grouped = groupEntriesByDate(allEntries ?? []);

  async function addEntry(content: string, entryDate: string): Promise<void> {
    const maxOrder = await getMaxSortOrderForDate(entryDate);
    const now = Date.now();
    const entry: LocalEntry = {
      id: generateId(),
      content,
      entryDate,
      sortOrder: maxOrder + 1,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      syncedAt: null,
    };
    await upsertEntry(entry);
  }

  async function updateContent(id: string, content: string): Promise<void> {
    const entry = await localDb.entries.get(id);
    if (!entry) return;
    await upsertEntry({ ...entry, content, updatedAt: Date.now(), syncedAt: null });
  }

  async function deleteEntry(id: string): Promise<void> {
    const entry = await localDb.entries.get(id);
    if (!entry) return;
    const now = Date.now();
    await upsertEntry({ ...entry, deletedAt: now, updatedAt: now, syncedAt: null });
  }

  async function moveEntry(
    id: string,
    toDate: string,
    newSortOrder: number
  ): Promise<void> {
    const entry = await localDb.entries.get(id);
    if (!entry) return;
    await upsertEntry({
      ...entry,
      entryDate: toDate,
      sortOrder: newSortOrder,
      updatedAt: Date.now(),
      syncedAt: null,
    });
  }

  async function reorderEntry(id: string, newSortOrder: number): Promise<void> {
    const entry = await localDb.entries.get(id);
    if (!entry) return;
    await upsertEntry({
      ...entry,
      sortOrder: newSortOrder,
      updatedAt: Date.now(),
      syncedAt: null,
    });
  }

  return {
    allEntries: allEntries ?? [],
    grouped,
    addEntry,
    updateContent,
    deleteEntry,
    moveEntry,
    reorderEntry,
  };
}
