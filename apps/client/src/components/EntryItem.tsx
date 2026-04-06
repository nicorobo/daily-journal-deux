import { useState } from "react";
import type { LocalEntry } from "@/db/dexie.js";

interface Props {
  entry: LocalEntry;
  onUpdate: (id: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
  isDragging?: boolean;
}

export function EntryItem({
  entry,
  onUpdate,
  onDelete,
  dragHandleProps,
  isDragging,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.content);

  async function saveEdit() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== entry.content) {
      await onUpdate(entry.id, trimmed);
    } else {
      setDraft(entry.content); // revert
    }
    setEditing(false);
  }

  function handleEditKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      saveEdit();
    }
    if (e.key === "Escape") {
      setDraft(entry.content);
      setEditing(false);
    }
  }

  return (
    <div className={`entry-item${isDragging ? " entry-item--dragging" : ""}`}>
      <div className="entry-item__drag-handle" {...dragHandleProps}>
        <DragIcon />
      </div>

      <div className="entry-item__content">
        {editing ? (
          <textarea
            className="entry-item__textarea"
            value={draft}
            autoFocus
            rows={Math.max(1, draft.split("\n").length)}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleEditKeyDown}
            onBlur={saveEdit}
          />
        ) : (
          <span onDoubleClick={() => setEditing(true)}>{entry.content}</span>
        )}
      </div>

      {!editing && (
        <div className="entry-item__actions">
          <button
            className="entry-item__action-btn"
            onClick={() => setEditing(true)}
            title="Edit"
          >
            Edit
          </button>
          <button
            className="entry-item__action-btn entry-item__action-btn--danger"
            onClick={() => onDelete(entry.id)}
            title="Delete"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

function DragIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5 3a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm6 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM5 7a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm6 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM5 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm6 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
    </svg>
  );
}
