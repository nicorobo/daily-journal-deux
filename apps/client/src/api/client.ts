import { hc } from "hono/client";
import type { AppType } from "@journal/server";

export const api = hc<AppType>(import.meta.env.VITE_API_URL, {
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_API_KEY}`,
  },
});
