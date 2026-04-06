import { Hono } from "hono";
import { apiKeyAuth } from "../../middleware/auth.js";
import entries from "./entries.js";
import sync from "./sync.js";

const journal = new Hono()
  .use("*", apiKeyAuth)
  .route("/entries", entries)
  .route("/sync", sync);

export default journal;
export type JournalType = typeof journal;
