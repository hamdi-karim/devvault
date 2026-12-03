"use client";

import { createContext, useCallback, useContext, useState } from "react";

import { ItemDrawer } from "@/components/items/ItemDrawer";
import type { ItemSummary } from "@/types/item";

type OpenItem = (item: ItemSummary) => void;

const ItemDrawerContext = createContext<OpenItem | null>(null);

export function useOpenItem(): OpenItem {
  const openItem = useContext(ItemDrawerContext);
  if (!openItem) throw new Error("useOpenItem must be used inside ItemDrawerProvider");
  return openItem;
}

interface ItemDrawerProviderProps {
  children: React.ReactNode;
}

// Owns the single item drawer for the app shell; cards open it via useOpenItem.
export function ItemDrawerProvider({ children }: ItemDrawerProviderProps) {
  const [item, setItem] = useState<ItemSummary | null>(null);
  const [open, setOpen] = useState(false);

  const openItem = useCallback((summary: ItemSummary) => {
    setItem(summary);
    setOpen(true);
  }, []);

  return (
    <ItemDrawerContext value={openItem}>
      {children}
      <ItemDrawer item={item} open={open} onOpenChange={setOpen} />
    </ItemDrawerContext>
  );
}
