import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and, isNull, asc } from "drizzle-orm";
import { db } from "../../db.js";
import { journalEntries } from "@journal/db";

const entryBodySchema = z.object({
  id: z.string().uuid(),
  content: z.string().min(1),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sortOrder: z.number(),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
});

const updateBodySchema = z.object({
  content: z.string().min(1).optional(),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  sortOrder: z.number().optional(),
  updatedAt: z.number().int(),
});

const entries = new Hono()
  // GET /entries?date=YYYY-MM-DD  or  GET /entries (all non-deleted)
  .get("/", async (c) => {
    const date = c.req.query("date");
    const rows = date
      ? await db
          .select()
          .from(journalEntries)
          .where(
            and(eq(journalEntries.entryDate, date), isNull(journalEntries.deletedAt))
          )
          .orderBy(asc(journalEntries.sortOrder))
      : await db
          .select()
          .from(journalEntries)
          .where(isNull(journalEntries.deletedAt))
          .orderBy(asc(journalEntries.entryDate), asc(journalEntries.sortOrder));
    return c.json(rows);
  })
  // POST /entries
  .post("/", zValidator("json", entryBodySchema), async (c) => {
    const body = c.req.valid("json");
    await db.insert(journalEntries).values({
      id: body.id,
      content: body.content,
      entryDate: body.entryDate,
      sortOrder: body.sortOrder,
      createdAt: new Date(body.createdAt),
      updatedAt: new Date(body.updatedAt),
      deletedAt: null,
    });
    const row = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, body.id))
      .then((r) => r[0]);
    return c.json(row, 201);
  })
  // PUT /entries/:id
  .put("/:id", zValidator("json", updateBodySchema), async (c) => {
    const id = c.req.param("id");
    const body = c.req.valid("json");
    await db
      .update(journalEntries)
      .set({
        ...(body.content !== undefined && { content: body.content }),
        ...(body.entryDate !== undefined && { entryDate: body.entryDate }),
        ...(body.sortOrder !== undefined && { sortOrder: body.sortOrder }),
        updatedAt: new Date(body.updatedAt),
      })
      .where(eq(journalEntries.id, id));
    const row = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, id))
      .then((r) => r[0]);
    if (!row) return c.json({ error: "Not found" }, 404);
    return c.json(row);
  })
  // DELETE /entries/:id (soft delete)
  .delete("/:id", async (c) => {
    const id = c.req.param("id");
    const now = new Date();
    await db
      .update(journalEntries)
      .set({ deletedAt: now, updatedAt: now })
      .where(eq(journalEntries.id, id));
    return c.json({ ok: true });
  });

export default entries;
