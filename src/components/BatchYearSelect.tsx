"use client";

import { useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export function BatchYearSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (year: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  return (
    <div className="min-w-0">
      <label
        id={`${id}-label`}
        className="mb-1 block text-xs font-semibold text-slate-300"
        htmlFor={`${id}-trigger`}
      >
        SSC Batch Year *
      </label>
      <button
        ref={trigger}
        id={`${id}-trigger`}
        type="button"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-expanded={open}
        aria-controls={`${id}-options`}
        onClick={() => setOpen((previous) => !previous)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-left text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        <span id={`${id}-value`}>Batch {value}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="mt-2 rounded-xl border border-slate-700 bg-slate-950 p-1">
          <select
            id={`${id}-options`}
            aria-labelledby={`${id}-label`}
            size={6}
            autoFocus
            value={value}
            onChange={(event) => {
              onChange(Number(event.target.value));
              close();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" || event.key === "Enter") {
                event.preventDefault();
                event.stopPropagation();
                close();
              }
            }}
            className="block w-full rounded-lg bg-slate-950 p-1 text-sm text-slate-200 outline-none [color-scheme:dark] [&_option]:rounded-md [&_option]:px-3 [&_option]:py-2"
          >
            {Array.from({ length: 60 }, (_, index) => 2025 - index).map(
              (year) => (
                <option key={year} value={year}>
                  Batch {year}
                </option>
              ),
            )}
          </select>
        </div>
      )}
    </div>
  );
}
