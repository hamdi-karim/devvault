"use server";

import { requireUserId } from "@/lib/auth/session";
import {
  createItem as createItemInDb,
  deleteItem as deleteItemInDb,
  type ItemDetail,
  updateItem as updateItemInDb,
} from "@/lib/db/items";
import { zodFieldErrors } from "@/lib/validations/form";
import {
  type CreateItemField,
  createItemSchema,
  itemIdSchema,
  type UpdateItemField,
  updateItemSchema,
} from "@/lib/validations/item";
import type { ActionResult } from "@/types/action";
import type { DeleteItemResult } from "@/types/item";

const GENERIC_ERROR = "Something went wrong. Please try again.";
const NOT_FOUND = "This item no longer exists.";
const INVALID_FIELDS = "Please fix the highlighted fields.";

// Saves the "New item" dialog. The user id always comes from the session.
export async function createItem(input: unknown): Promise<ActionResult<CreateItemField, ItemDetail>> {
  const userId = await requireUserId();

  const parsed = createItemSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = zodFieldErrors<CreateItemField>(parsed.error);
    return { success: false, data: null, error: INVALID_FIELDS, fieldErrors };
  }

  try {
    const item = await createItemInDb(userId, parsed.data);
    if (!item) {
      console.error(`Item create failed: system type "${parsed.data.type}" not found`);
      return { success: false, data: null, error: GENERIC_ERROR };
    }
    return { success: true, data: item, error: null };
  } catch (error) {
    console.error("Item create failed", error);
    return { success: false, data: null, error: GENERIC_ERROR };
  }
}

// Saves the drawer's edit form. The user id always comes from the session, and
// the query only updates items that user owns.
export async function updateItem(
  itemId: unknown,
  input: unknown,
): Promise<ActionResult<UpdateItemField, ItemDetail>> {
  const userId = await requireUserId();

  if (typeof itemId !== "string" || itemId.length === 0) {
    return { success: false, data: null, error: NOT_FOUND };
  }

  const parsed = updateItemSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = zodFieldErrors<UpdateItemField>(parsed.error);
    return { success: false, data: null, error: INVALID_FIELDS, fieldErrors };
  }

  try {
    const item = await updateItemInDb(userId, itemId, parsed.data);
    if (!item) return { success: false, data: null, error: NOT_FOUND };
    return { success: true, data: item, error: null };
  } catch (error) {
    console.error("Item update failed", error);
    return { success: false, data: null, error: GENERIC_ERROR };
  }
}

// Deletes one of the session user's items after the drawer's confirmation.
// Deleting an item that's already gone counts as success, so the drawer can
// close; items that belong to someone else look the same and are left alone.
export async function deleteItem(itemId: unknown): Promise<ActionResult<never, DeleteItemResult>> {
  const userId = await requireUserId();

  const parsed = itemIdSchema.safeParse(itemId);
  if (!parsed.success) return { success: false, data: null, error: NOT_FOUND };

  try {
    const deleted = await deleteItemInDb(userId, parsed.data);
    return { success: true, data: { alreadyDeleted: !deleted }, error: null };
  } catch (error) {
    console.error("Item delete failed", error);
    return { success: false, data: null, error: GENERIC_ERROR };
  }
}
