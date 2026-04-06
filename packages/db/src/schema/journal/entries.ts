import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const journalEntries = sqliteTable("journal_entries", {
  // Client-generated UUID — no server-side ID needed (local-first)
  id: text("id").primaryKey(),
  content: text("content").notNull(),
  entryDate: text("entry_date").notNull(), // "YYYY-MM-DD"
  sortOrder: real("sort_order").notNull(), // float for O(1) midpoint reordering
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  deletedAt: integer("deleted_at", { mode: "timestamp_ms" }), // null = not deleted
});

export type JournalEntry = typeof journalEntries.$inferSelect;
export type NewJournalEntry = typeof journalEntries.$inferInsert;
