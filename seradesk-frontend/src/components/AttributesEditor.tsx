"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button, EmptyState, Input } from "@/components/ui";

/**
 * Key/value editor for the zero-migration `attributes` JSONB — the same
 * pattern everywhere: fields are addable and removable at runtime.
 */
export function AttributesEditor({
  attributes,
  onSave,
  busy = false,
  hint,
}: {
  attributes: Record<string, unknown>;
  onSave: (next: Record<string, unknown>) => void;
  busy?: boolean;
  hint?: string;
}) {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");

  return (
    <div>
      {Object.keys(attributes).length === 0 && <EmptyState message="No attributes yet." />}
      <ul className="mb-4 divide-y divide-slate-100">
        {Object.entries(attributes).map(([k, v]) => (
          <li key={k} className="flex items-center justify-between py-2 text-sm">
            <span className="font-mono text-xs text-ink-soft">{k}</span>
            <span className="flex items-center gap-2">
              <span className="max-w-xs truncate text-ink">{String(v)}</span>
              <button
                className="text-slate-300 transition-colors hover:text-rose-500"
                title="Remove attribute"
                disabled={busy}
                onClick={() => {
                  const next = { ...attributes };
                  delete next[k];
                  onSave(next);
                }}
              >
                <Trash2 size={14} />
              </button>
            </span>
          </li>
        ))}
      </ul>
      <div className="flex items-end gap-2">
        <Input
          label="Attribute"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder={hint ?? "key"}
        />
        <Input label="Value" value={value} onChange={(e) => setValue(e.target.value)} />
        <Button
          variant="secondary"
          disabled={!key.trim() || busy}
          onClick={() => {
            onSave({ ...attributes, [key.trim()]: value });
            setKey("");
            setValue("");
          }}
        >
          Save
        </Button>
      </div>
    </div>
  );
}
