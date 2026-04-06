import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { Database } from "bun:sqlite";
import { createDb } from "./client.js";
import { resolve } from "path";

const dbPath = process.env.DB_PATH ?? "app.db";
const sqlite = new Database(dbPath);
sqlite.exec("PRAGMA journal_mode=WAL;");

const db = createDb(sqlite);

await migrate(db, {
  migrationsFolder: resolve(import.meta.dir, "../migrations"),
});

console.log("Migrations complete");
sqlite.close();
