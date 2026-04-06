import { useSync } from "@/hooks/useSync.js";

export function SyncStatus() {
  const { status } = useSync();

  if (status === "idle") return null;

  return (
    <div className="sync-status" title={status === "error" ? "Sync failed" : "Syncing…"}>
      <span className={`sync-status__dot sync-status__dot--${status}`} />
      <span>{status === "error" ? "Sync error" : "Syncing"}</span>
    </div>
  );
}
