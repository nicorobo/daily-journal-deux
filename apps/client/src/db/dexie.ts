import Dexie, { type Table } from "dexie";
import type { Entry } from "@journal/shared";

export interface LocalEntry extends Entry {
  syncedAt: number | null; // null = pending sync
}

class JournalDatabase extends Dexie {
  entries!: Table<LocalEntry, string>;

  constructor() {
    super("JournalDB");
    this.version(1).stores({
      // Indexed fields for efficient queries
      entries: "id, entryDate, sortOrder, updatedAt, syncedAt, deletedAt",
    });
  }
}

export const localDb = new JournalDatabase();
