import { Database } from "bun:sqlite";
import { createDb } from "@journal/db";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { resolve } from "path";

const dbPath = process.env.DB_PATH ?? "app.db";
const sqlite = new Database(dbPath);
sqlite.exec("PRAGMA journal_mode=WAL;");

export const db = createDb(sqlite);

// Run pending migrations on startup
await migrate(db, {
  migrationsFolder: resolve(import.meta.dir, "../../../packages/db/migrations"),
});
