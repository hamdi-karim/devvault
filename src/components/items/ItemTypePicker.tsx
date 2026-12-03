"use client";

import { cn } from "cn";
import { useRef } from "react";

import { CREATABLE_ITEM_TYPE_SLUGS, type CreatableItemTypeSlug, SYSTEM_ITEM_TYPES } from "@/lib/constants/item-types";
import { ITEM_TYPE_ICONS } from "@/lib/item-type-icons";
import { typeColorVar } from "@/lib/type-color";

const CREATABLE_TYPES = SYSTEM_ITEM_TYPES.filter((type) =>
  (CREATABLE_ITEM_TYPE_SLUGS as readonly string[]).includes(type.slug),
);

interface ItemTypePickerProps {
  value: CreatableItemTypeSlug;
  onChange: (value: CreatableItemTypeSlug) => void;
  disabled?: boolean;
}

const NEXT_KEYS = new Set(["ArrowRight", "ArrowDown"]);
const PREVIOUS_KEYS = new Set(["ArrowLeft", "ArrowUp"]);

// Index the arrow / Home / End key moves to, wrapping around; null for other keys.
function targetIndex(key: string, current: number, count: number): number | null {
  if (NEXT_KEYS.has(key)) return (current + 1) % count;
  if (PREVIOUS_KEYS.has(key)) return (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

// Segmented radio group of the item types the "New item" dialog can create,
// each tinted with its type color when selected. Keyboard works like native
// radios: Tab reaches the selected type, arrow keys move and select.
export function ItemTypePicker({ value, onChange, disabled }: ItemTypePickerProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const current = CREATABLE_TYPES.findIndex((type) => type.slug === value);
    const next = targetIndex(event.key, current, CREATABLE_TYPES.length);
    if (next === null) return;

    event.preventDefault();
    onChange(CREATABLE_TYPES[next].slug as CreatableItemTypeSlug);
    buttonRefs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Item type"
      onKeyDown={handleKeyDown}
      className="grid grid-cols-5 gap-1.5"
    >
      {CREATABLE_TYPES.map((type, index) => {
        const Icon = ITEM_TYPE_ICONS[type.icon];
        const selected = type.slug === value;

        return (
          <button
            key={type.slug}
            ref={(element) => {
              buttonRefs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(type.slug as CreatableItemTypeSlug)}
            style={typeColorVar(type.color)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
              selected
                ? "border-(--type-color) bg-(--type-color)/10 text-foreground"
                : "border-input text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4 text-(--type-color)" />
            {type.name}
          </button>
        );
      })}
    </div>
  );
}
