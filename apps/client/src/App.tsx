import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { EntryInput } from "./components/EntryInput.js";
import { EntryList } from "./components/EntryList.js";
import { ContributionGraph } from "./components/ContributionGraph.js";
import { SyncStatus } from "./components/SyncStatus.js";
import { useEntries } from "./hooks/useEntries.js";
import { useDragDrop } from "./hooks/useDragDrop.js";

export function App() {
  const { grouped, addEntry, updateContent, deleteEntry, moveEntry, reorderEntry } =
    useEntries();

  const { onDragOver, onDragEnd } = useDragDrop({
    grouped,
    moveEntry,
    reorderEntry,
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>Daily Journal</h1>
        <SyncStatus />
      </header>

      <EntryInput onSubmit={addEntry} />

      <ContributionGraph />

      <DndContext sensors={sensors} onDragOver={onDragOver} onDragEnd={onDragEnd}>
        <EntryList
          grouped={grouped}
          onUpdate={updateContent}
          onDelete={deleteEntry}
        />
      </DndContext>
    </div>
  );
}
