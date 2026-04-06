import { todayISO } from "@/utils/dates.js";

interface Props {
  value: string;
  onChange: (date: string) => void;
}

export function DatePicker({ value, onChange }: Props) {
  return (
    <input
      type="date"
      value={value}
      max={todayISO()}
      onChange={(e) => onChange(e.target.value)}
      style={{
        background: "var(--color-surface, #161b22)",
        border: "1px solid var(--color-border, #30363d)",
        borderRadius: 6,
        color: "var(--color-text, #e6edf3)",
        fontSize: 14,
        padding: "4px 8px",
        cursor: "pointer",
      }}
    />
  );
}
