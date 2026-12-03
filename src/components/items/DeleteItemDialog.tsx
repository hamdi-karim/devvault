"use client";

import { Loader2, Trash2 } from "lucide-react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteItem } from "@/actions/items";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { ItemDetail } from "@/lib/db/items";

const GENERIC_ERROR = "Something went wrong. Please try again.";

interface DeleteItemDialogProps {
  item: ItemDetail | null;
  onDeleted: () => void;
}

// Drawer Delete button with its confirmation. On success it closes the drawer
// (via onDeleted) and refreshes the page so cards, stats and counts update.
export function DeleteItemDialog({ item, onDeleted }: DeleteItemDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (pending) return;
    setOpen(next);
  }

  function handleDelete() {
    if (!item) return;
    startTransition(async () => {
      try {
        const result = await deleteItem(item.id);
        if (result.success) {
          setOpen(false);
          onDeleted();
          if (result.data?.alreadyDeleted) toast.info("This item was already deleted.");
          else toast.success("Item deleted");
          router.refresh();
          return;
        }
        toast.error(result.error ?? GENERIC_ERROR);
      } catch (error) {
        // Let Next handle redirects; anything else is a failed request.
        unstable_rethrow(error);
        toast.error(GENERIC_ERROR);
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={!item}
            aria-label="Delete"
            title="Delete"
            className="ml-auto text-destructive"
          />
        }
      >
        <Trash2 />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this item?</AlertDialogTitle>
          <AlertDialogDescription>
            &ldquo;{item?.title}&rdquo; will be permanently deleted and removed from its collections. This
            can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete} disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
