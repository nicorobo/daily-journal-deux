import { api } from "./client.js";
import { localDb, type LocalEntry } from "@/db/dexie.js";
import { upsertEntry, markSynced, getUnsyncedEntries } from "@/db/operations.js";

const LAST_SYNCED_KEY = "journal_last_synced_at";

function getLastSyncedAt(): number {
  return Number(localStorage.getItem(LAST_SYNCED_KEY) ?? "0");
}

function saveLastSyncedAt(value: number): void {
  localStorage.setItem(LAST_SYNCED_KEY, String(value));
}

export async function syncWithServer(): Promise<void> {
  const unsynced = await getUnsyncedEntries();
  const since = getLastSyncedAt();

  const res = await api.api.journal.sync.$post({
    json: {
      entries: unsynced.map((e) => ({
        id: e.id,
        content: e.content,
        entryDate: e.entryDate,
        sortOrder: e.sortOrder,
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
        deletedAt: e.deletedAt,
      })),
    },
    query: { since: String(since) },
  });

  if (!res.ok) {
    throw new Error(`Sync failed: ${res.status}`);
  }

  const { entries: serverEntries, serverNow } = await res.json();

  // Merge server entries: server wins if its updatedAt >= local
  for (const serverEntry of serverEntries) {
    const local = await localDb.entries.get(serverEntry.id);
    if (!local || serverEntry.updatedAt >= local.updatedAt) {
      const merged: LocalEntry = {
        ...serverEntry,
        syncedAt: serverNow,
      };
      await upsertEntry(merged);
    }
  }

  // Mark previously unsynced entries as synced
  if (unsynced.length > 0) {
    await markSynced(
      unsynced.map((e) => e.id),
      serverNow
    );
  }

  saveLastSyncedAt(serverNow);
}
