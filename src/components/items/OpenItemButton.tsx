"use client";

import { useOpenItem } from "@/components/items/ItemDrawerProvider";
import type { ItemSummary } from "@/types/item";

interface OpenItemButtonProps {
  item: ItemSummary;
}

// Invisible button stretched over a card (which must be `relative`) that opens the item drawer.
export function OpenItemButton({ item }: OpenItemButtonProps) {
  const openItem = useOpenItem();

  return (
    <button
      type="button"
      onClick={() => openItem(item)}
      className="absolute inset-0 cursor-pointer rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="sr-only">Open {item.title}</span>
    </button>
  );
}
