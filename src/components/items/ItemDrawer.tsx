"use client";

import { File } from "lucide-react";
import { useState } from "react";

import { ItemDetailBody, ItemDetailSkeleton } from "@/components/items/ItemDetailBody";
import { ItemDrawerActions } from "@/components/items/ItemDrawerActions";
import { ItemEditForm } from "@/components/items/ItemEditForm";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useItemDetail } from "@/hooks/use-item-detail";
import { ITEM_TYPE_ICONS } from "@/lib/item-type-icons";
import { typeColorVar } from "@/lib/type-color";
import type { ItemDetail } from "@/lib/db/items";
import type { ItemSummary } from "@/types/item";

interface ItemDrawerProps {
  item: ItemSummary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Right-side item detail view. The header renders from the card's summary right
// away; the rest loads from /api/items/[id]. Edit switches the same drawer to
// an inline form; closing the drawer leaves edit mode.
export function ItemDrawer({ item, open, onOpenChange }: ItemDrawerProps) {
  const { item: detail, error, isLoading, retry, replace } = useItemDetail(item);
  const [editing, setEditing] = useState(false);
  const type = detail?.type ?? item?.type;
  const TypeIcon = (type && ITEM_TYPE_ICONS[type.icon]) || File;

  function handleOpenChange(next: boolean) {
    if (!next) setEditing(false);
    onOpenChange(next);
  }

  function handleSaved(saved: ItemDetail) {
    replace(saved);
    setEditing(false);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        style={type ? typeColorVar(type.color) : undefined}
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="flex-row items-center gap-3 border-b bg-linear-to-b from-(--type-color)/12 to-transparent p-5 pr-12">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--type-color)/15 text-(--type-color)">
            <TypeIcon className="size-4" />
          </span>
          <div className="min-w-0 space-y-1.5">
            <SheetTitle className="text-xl font-semibold tracking-tight">
              {detail?.title ?? item?.title}
            </SheetTitle>
            {type && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-(--type-color)/15 px-2.5 py-0.5 text-xs font-medium text-(--type-color)">
                  {type.name}
                </span>
                {detail?.language && (
                  <span className="rounded-full border px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
                    {detail.language}
                  </span>
                )}
              </div>
            )}
          </div>
        </SheetHeader>

        {editing && detail ? (
          <ItemEditForm item={detail} onCancel={() => setEditing(false)} onSaved={handleSaved} />
        ) : (
          <>
            <ItemDrawerActions
              item={detail}
              onEdit={() => setEditing(true)}
              onDeleted={() => handleOpenChange(false)}
            />

            <div className="min-h-0 flex-1 overflow-y-auto bg-background/40 p-5" aria-busy={isLoading}>
              {isLoading && <ItemDetailSkeleton />}
              {error && (
                <div className="space-y-3 rounded-xl border border-dashed p-6 text-center text-sm">
                  <p className="text-muted-foreground">{error}</p>
                  <Button variant="outline" size="sm" onClick={retry}>
                    Try again
                  </Button>
                </div>
              )}
              {detail && <ItemDetailBody item={detail} />}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
