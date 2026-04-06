import { useState, useEffect, useCallback } from "react";
import { syncWithServer } from "@/api/sync.js";

type SyncStatus = "idle" | "syncing" | "error";

export function useSync() {
  const [status, setStatus] = useState<SyncStatus>("idle");

  const runSync = useCallback(async () => {
    setStatus("syncing");
    try {
      await syncWithServer();
      setStatus("idle");
    } catch (err) {
      console.warn("Sync error:", err);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    runSync();
    const interval = setInterval(runSync, 30_000);
    window.addEventListener("focus", runSync);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", runSync);
    };
  }, [runSync]);

  return { status };
}
