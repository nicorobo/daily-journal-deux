export interface Entry {
  id: string; // client-generated UUID
  content: string;
  entryDate: string; // "YYYY-MM-DD"
  sortOrder: number; // float for fractional midpoint reordering
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms
  deletedAt: number | null; // epoch ms, null = not deleted
}

export type NewEntry = Omit<Entry, "createdAt" | "updatedAt" | "deletedAt">;

// Payload sent client → server during sync
export interface SyncPushPayload {
  entries: Entry[];
}

// Response from server → client during sync
export interface SyncPullResponse {
  entries: Entry[];
  serverNow: number; // server's epoch ms — client stores as next "since"
}
