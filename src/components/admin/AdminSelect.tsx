"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { HUB_FIELD_CLASS } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
};

type AdminSelectProps<T extends string = string> = {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  className?: string;
};

export function AdminSelect<T extends string = string>({
  value,
  options,
  onChange,
  className,
}: AdminSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          HUB_FIELD_CLASS,
          "flex cursor-pointer items-center justify-between gap-2 text-left",
          open ? "outline-primary/65" : ""
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate text-white">{selected?.label}</span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-white/50 transition-transform duration-150",
            open ? "rotate-180 text-primary" : ""
          )}
        />
      </button>

      {open ? (
        <ul
          role="listbox"
          className="absolute right-0 left-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-white/12 bg-[#1c1c1e] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors",
                    isSelected
                      ? "bg-primary/15 text-primary"
                      : "text-white/80 hover:bg-white/[0.07] hover:text-white"
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected ? <Check className="size-3.5 shrink-0" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
