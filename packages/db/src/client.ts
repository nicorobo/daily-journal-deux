import { drizzle } from "drizzle-orm/bun-sqlite";
import type { Database } from "bun:sqlite";
import * as schema from "./schema/index.js";

export function createDb(sqlite: Database) {
  return drizzle(sqlite, { schema });
}

export type AppDb = ReturnType<typeof createDb>;
