import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { sql, gt, or } from "drizzle-orm";
import { db } from "../../db.js";
import { journalEntries } from "@journal/db";
import type { SyncPullResponse } from "@journal/shared";

const syncBodySchema = z.object({
  entries: z.array(
    z.object({
      id: z.string().uuid(),
      content: z.string(),
      entryDate: z.string(),
      sortOrder: z.number(),
      createdAt: z.number().int(),
      updatedAt: z.number().int(),
      deletedAt: z.number().int().nullable(),
    })
  ),
});

const sync = new Hono().post(
  "/",
  zValidator("json", syncBodySchema),
  async (c) => {
    const since = Number(c.req.query("since") ?? "0");
    const { entries } = c.req.valid("json");
    const serverNow = Date.now();

    // Upsert each incoming entry with last-write-wins on updatedAt
    for (const entry of entries) {
      await db
        .insert(journalEntries)
        .values({
          id: entry.id,
          content: entry.content,
          entryDate: entry.entryDate,
          sortOrder: entry.sortOrder,
          createdAt: new Date(entry.createdAt),
          updatedAt: new Date(entry.updatedAt),
          deletedAt: entry.deletedAt ? new Date(entry.deletedAt) : null,
        })
        .onConflictDoUpdate({
          target: journalEntries.id,
          set: {
            content: sql`CASE WHEN excluded.updated_at > journal_entries.updated_at THEN excluded.content ELSE journal_entries.content END`,
            entryDate: sql`CASE WHEN excluded.updated_at > journal_entries.updated_at THEN excluded.entry_date ELSE journal_entries.entry_date END`,
            sortOrder: sql`CASE WHEN excluded.updated_at > journal_entries.updated_at THEN excluded.sort_order ELSE journal_entries.sort_order END`,
            deletedAt: sql`CASE WHEN excluded.updated_at > journal_entries.updated_at THEN excluded.deleted_at ELSE journal_entries.deleted_at END`,
            updatedAt: sql`MAX(excluded.updated_at, journal_entries.updated_at)`,
          },
        });
    }

    // Return all rows changed since the client's last sync
    const sinceDate = new Date(since);
    const changed = await db
      .select()
      .from(journalEntries)
      .where(
        or(
          gt(journalEntries.updatedAt, sinceDate),
          gt(journalEntries.deletedAt, sinceDate)
        )
      );

    // Serialize timestamps as epoch ms for the client
    const response: SyncPullResponse = {
      entries: changed.map((row) => ({
        id: row.id,
        content: row.content,
        entryDate: row.entryDate,
        sortOrder: row.sortOrder,
        createdAt: row.createdAt!.getTime(),
        updatedAt: row.updatedAt!.getTime(),
        deletedAt: row.deletedAt ? row.deletedAt.getTime() : null,
      })),
      serverNow,
    };

    return c.json(response);
  }
);

export default sync;
