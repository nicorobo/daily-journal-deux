import { DayGroup } from "./DayGroup.js";
import type { LocalEntry } from "@/db/dexie.js";

interface Props {
  grouped: Map<string, LocalEntry[]>;
  onUpdate: (id: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function EntryList({ grouped, onUpdate, onDelete }: Props) {
  if (grouped.size === 0) {
    return (
      <p style={{ color: "#7d8590", fontSize: 14, textAlign: "center", margin: "40px 0" }}>
        No entries yet. Write something above to get started.
      </p>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {[...grouped.entries()].map(([date, entries]) => (
        <DayGroup
          key={date}
          date={date}
          entries={entries}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
