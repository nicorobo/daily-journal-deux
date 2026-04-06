import { useState, useRef } from "react";
import { DatePicker } from "./DatePicker.js";
import { todayISO } from "@/utils/dates.js";

interface Props {
  onSubmit: (content: string, date: string) => Promise<void>;
}

export function EntryInput({ onSubmit }: Props) {
  const [content, setContent] = useState("");
  const [date, setDate] = useState(todayISO);
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  async function handleSubmit() {
    const trimmed = content.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(trimmed, date);
      setContent("");
      // Auto-resize back to one line
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    } finally {
      setSubmitting(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setContent(e.target.value);
    // Auto-grow textarea
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }

  return (
    <div className="entry-input">
      <div className="entry-input__row">
        <textarea
          ref={textareaRef}
          className="entry-input__textarea"
          placeholder="Write something… (Enter to submit, Shift+Enter for newline)"
          value={content}
          rows={1}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={submitting}
        />
        <button
          className="entry-input__submit"
          onClick={handleSubmit}
          disabled={!content.trim() || submitting}
        >
          Add
        </button>
      </div>
      <div className="entry-input__controls">
        <span>Date:</span>
        <DatePicker value={date} onChange={setDate} />
      </div>
    </div>
  );
}
