"use client";

import { Check, Copy, Pencil, Pin, Star } from "lucide-react";

import { DeleteItemDialog } from "@/components/items/DeleteItemDialog";
import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import type { ItemDetail } from "@/lib/db/items";

const COMING_SOON = "Coming soon";

interface CopyButtonProps {
  text: string | null;
}

function CopyButton({ text }: CopyButtonProps) {
  const { copied, copy } = useCopyToClipboard();

  function handleCopy() {
    if (text) void copy(text);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      disabled={!text}
      aria-label={copied ? "Copied" : "Copy content"}
    >
      {copied ? <Check className="text-emerald-500" /> : <Copy />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

interface ItemDrawerActionsProps {
  item: ItemDetail | null;
  onEdit: () => void;
  onDeleted: () => void;
}

// Favorite and Pin are display-only until those mutations exist.
export function ItemDrawerActions({ item, onEdit, onDeleted }: ItemDrawerActionsProps) {
  const isFavorite = item?.isFavorite ?? false;
  const isPinned = item?.isPinned ?? false;

  return (
    <div className="flex items-center gap-1 border-b bg-popover px-4 py-2">
      <Button
        variant="ghost"
        size="icon-sm"
        disabled
        aria-pressed={isFavorite}
        aria-label={isFavorite ? "Unfavorite" : "Favorite"}
        title={COMING_SOON}
      >
        <Star className={isFavorite ? "fill-yellow-400 text-yellow-400" : undefined} />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled
        aria-pressed={isPinned}
        aria-label={isPinned ? "Unpin" : "Pin"}
        title={COMING_SOON}
      >
        <Pin className={isPinned ? "fill-current" : undefined} />
      </Button>
      <CopyButton text={item ? (item.content ?? item.url) : null} />
      <Button variant="ghost" size="icon-sm" disabled={!item} onClick={onEdit} aria-label="Edit" title="Edit">
        <Pencil />
      </Button>
      <DeleteItemDialog item={item} onDeleted={onDeleted} />
    </div>
  );
}
