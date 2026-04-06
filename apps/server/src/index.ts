import { Hono } from "hono";
import { cors } from "hono/cors";
import journal from "./routes/journal/index.js";

const app = new Hono()
  .use(
    "*",
    cors({
      origin: process.env.CLIENT_ORIGIN ?? "*",
      allowHeaders: ["Authorization", "Content-Type"],
      allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    })
  )
  .route("/api/journal", journal);

export type AppType = typeof app;

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
