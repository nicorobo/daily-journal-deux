import type { DragEndEvent, DragOverEvent } from "@dnd-kit/core";
import { useRef } from "react";
import type { LocalEntry } from "@/db/dexie.js";
import { midpointOrder } from "@/utils/dates.js";

interface UseDragDropProps {
  grouped: Map<string, LocalEntry[]>;
  moveEntry: (id: string, toDate: string, sortOrder: number) => Promise<void>;
  reorderEntry: (id: string, sortOrder: number) => Promise<void>;
}

export function useDragDrop({
  grouped,
  moveEntry,
  reorderEntry,
}: UseDragDropProps) {
  // Track which container the dragged item is currently over
  const activeContainerRef = useRef<string | null>(null);

  function findContainerForEntry(entryId: string): string | undefined {
    for (const [date, entries] of grouped) {
      if (entries.some((e) => e.id === entryId)) return date;
    }
    return undefined;
  }

  function onDragOver(event: DragOverEvent) {
    const { over } = event;
    if (!over) return;

    // `over` can be either a day container (droppable) or another entry (sortable)
    // If over a sortable entry, find its container date
    const overId = String(over.id);
    if (grouped.has(overId)) {
      activeContainerRef.current = overId;
    } else {
      activeContainerRef.current = findContainerForEntry(overId) ?? null;
    }
  }

  async function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    activeContainerRef.current = null;

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    // Find source container and entry
    const sourceDate = findContainerForEntry(activeId);
    if (!sourceDate) return;

    const sourceEntries = grouped.get(sourceDate) ?? [];
    const activeEntry = sourceEntries.find((e) => e.id === activeId);
    if (!activeEntry) return;

    // Determine target container: either a date key (dropped on container) or another entry
    let targetDate: string;
    let targetEntries: LocalEntry[];

    if (grouped.has(overId)) {
      // Dropped directly on a day container
      targetDate = overId;
      targetEntries = grouped.get(overId) ?? [];
    } else {
      // Dropped on another entry
      targetDate = findContainerForEntry(overId) ?? sourceDate;
      targetEntries = grouped.get(targetDate) ?? [];
    }

    const isSameContainer = sourceDate === targetDate;

    if (isSameContainer && activeId === overId) return; // no-op

    // Calculate new sort order
    let newSortOrder: number;

    if (grouped.has(overId)) {
      // Dropped on empty container — append at end
      const maxOrder =
        targetEntries.length > 0
          ? Math.max(...targetEntries.map((e) => e.sortOrder))
          : 0;
      newSortOrder = maxOrder + 1;
    } else {
      const overEntry = targetEntries.find((e) => e.id === overId);
      if (!overEntry) return;

      const overIndex = targetEntries.findIndex((e) => e.id === overId);
      const activeIndex = isSameContainer
        ? sourceEntries.findIndex((e) => e.id === activeId)
        : -1;

      // Determine insert position
      if (isSameContainer && activeIndex < overIndex) {
        // Moving down: insert after overEntry
        const nextEntry = targetEntries[overIndex + 1];
        newSortOrder = midpointOrder(overEntry.sortOrder, nextEntry?.sortOrder);
      } else {
        // Moving up (or cross-container): insert before overEntry
        const prevEntry =
          overIndex > 0 ? targetEntries[overIndex - 1] : undefined;
        // Skip the active entry itself when computing prev for same container
        const effectivePrev =
          isSameContainer && prevEntry?.id === activeId
            ? targetEntries[overIndex - 2]
            : prevEntry;
        newSortOrder = midpointOrder(
          effectivePrev?.sortOrder,
          overEntry.sortOrder
        );
      }
    }

    if (isSameContainer) {
      await reorderEntry(activeId, newSortOrder);
    } else {
      await moveEntry(activeId, targetDate, newSortOrder);
    }
  }

  return { onDragOver, onDragEnd };
}
