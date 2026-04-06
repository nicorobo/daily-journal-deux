import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { SortableEntry } from "./SortableEntry.js";
import { formatDateHeader } from "@/utils/dates.js";
import type { LocalEntry } from "@/db/dexie.js";

interface Props {
  date: string;
  entries: LocalEntry[];
  onUpdate: (id: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function DayGroup({ date, entries, onUpdate, onDelete }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: date });

  return (
    <div className={`day-group${isOver ? " day-group--drag-over" : ""}`}>
      <div className="day-group__header">{formatDateHeader(date)}</div>
      <div className="day-group__entries" ref={setNodeRef}>
        <SortableContext
          items={entries.map((e) => e.id)}
          strategy={verticalListSortingStrategy}
        >
          {entries.map((entry) => (
            <SortableEntry
              key={entry.id}
              entry={entry}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
