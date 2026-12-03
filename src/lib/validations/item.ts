import { z } from "zod";

import { CREATABLE_ITEM_TYPE_SLUGS } from "@/lib/constants/item-types";

// Trimmed text where an empty value is stored as null.
function optionalText(max: number, message: string) {
  return z
    .string()
    .trim()
    .max(max, message)
    .nullish()
    .transform((value) => value || null);
}

const url = z
  .string()
  .trim()
  .max(2048, "URL must be at most 2048 characters")
  .nullish()
  .transform((value) => value || null)
  .pipe(z.url({ protocol: /^https?$/, message: "Enter a valid http(s) URL" }).nullable());

const tag = z.string().trim().min(1, "Tags can't be empty").max(50, "Tags must be at most 50 characters");

export const updateItemSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title must be at most 200 characters"),
  description: optionalText(1000, "Description must be at most 1000 characters"),
  content: optionalText(100_000, "Content is too long"),
  language: optionalText(50, "Language must be at most 50 characters"),
  url,
  tags: z
    .array(tag)
    .max(20, "Use at most 20 tags")
    .default([])
    .transform((tags) => [...new Set(tags)]),
});

export type UpdateItemInput = z.output<typeof updateItemSchema>;
export type UpdateItemField = keyof UpdateItemInput;

// The "New item" dialog: the same fields as editing, plus the type. A link
// needs its URL; other types may leave it empty.
export const createItemSchema = updateItemSchema
  .extend({ type: z.enum(CREATABLE_ITEM_TYPE_SLUGS, { message: "Choose an item type" }) })
  .refine((input) => input.type !== "links" || input.url !== null, {
    path: ["url"],
    message: "URL is required",
  });

export type CreateItemInput = z.output<typeof createItemSchema>;
export type CreateItemField = keyof CreateItemInput;

// Item ids are cuids; this only rejects values that can't be an id at all.
export const itemIdSchema = z.string().min(1).max(64);
