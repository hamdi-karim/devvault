"use client";

import { Check, Copy, Pencil, Pin, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import type { ItemDetail } from "@/lib/db/items";

const COPY_FEEDBACK_MS = 1500;
const COMING_SOON = "Coming soon";

interface CopyButtonProps {
  text: string | null;
}

function CopyButton({ text }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard access denied (e.g. insecure context): leave the button as is.
    }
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
}

// Favorite, Pin and Delete are display-only until those mutations exist.
export function ItemDrawerActions({ item, onEdit }: ItemDrawerActionsProps) {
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
      <Button
        variant="ghost"
        size="icon-sm"
        disabled
        aria-label="Delete"
        title={COMING_SOON}
        className="ml-auto text-destructive"
      >
        <Trash2 />
      </Button>
    </div>
  );
}
