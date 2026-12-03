import type { Prisma } from "@/generated/prisma/client";
import { SYSTEM_ITEM_TYPES } from "@/lib/constants/item-types";
import { db } from "@/lib/db";
import { creatableContentType, creatableItemFields, editableItemFields } from "@/lib/item-fields";
import type { CreateItemInput, UpdateItemInput } from "@/lib/validations/item";

export interface DashboardItemType {
  slug: string;
  name: string;
  icon: string;
  color: string;
}

export interface DashboardItem {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  language: string | null;
  url: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  // Last used time, falling back to last update for items never opened.
  lastUsedAt: string;
  type: DashboardItemType;
  tags: string[];
}

export interface SidebarItemType extends DashboardItemType {
  id: string;
  proOnly: boolean;
  itemCount: number;
}

export interface ItemStats {
  items: number;
  favoriteItems: number;
}

const itemSelect = {
  id: true,
  title: true,
  description: true,
  content: true,
  language: true,
  url: true,
  isFavorite: true,
  isPinned: true,
  lastUsedAt: true,
  updatedAt: true,
  type: { select: { slug: true, name: true, icon: true, color: true } },
  tags: { select: { name: true }, orderBy: { name: "asc" } },
} satisfies Prisma.ItemSelect;

// Most recently used first; never-used items fall back to last update.
const recentFirst = [
  { lastUsedAt: { sort: "desc", nulls: "last" } },
  { updatedAt: "desc" },
] satisfies Prisma.ItemOrderByWithRelationInput[];

type SelectedItem = Prisma.ItemGetPayload<{ select: typeof itemSelect }>;

function toDashboardItem({ lastUsedAt, updatedAt, tags, ...item }: SelectedItem): DashboardItem {
  return {
    ...item,
    lastUsedAt: (lastUsedAt ?? updatedAt).toISOString(),
    tags: tags.map((tag) => tag.name),
  };
}

export async function getPinnedItems(userId: string): Promise<DashboardItem[]> {
  const items = await db.item.findMany({
    where: { userId, isPinned: true },
    orderBy: recentFirst,
    select: itemSelect,
  });

  return items.map(toDashboardItem);
}

export async function getRecentItems(userId: string, limit: number): Promise<DashboardItem[]> {
  const items = await db.item.findMany({
    where: { userId },
    orderBy: recentFirst,
    take: limit,
    select: itemSelect,
  });

  return items.map(toDashboardItem);
}

export interface ItemsByType {
  type: DashboardItemType;
  items: DashboardItem[];
}

// A system type (or the user's own type) by slug with the user's items of it,
// most recently used first. Returns null for an unknown slug.
export async function getItemsByType(userId: string, slug: string): Promise<ItemsByType | null> {
  const type = await db.itemType.findFirst({
    where: { slug, OR: [{ isSystem: true }, { userId }] },
    select: {
      slug: true,
      name: true,
      icon: true,
      color: true,
      items: { where: { userId }, orderBy: recentFirst, select: itemSelect },
    },
  });

  if (!type) return null;

  const { items, ...itemType } = type;
  return { type: itemType, items: items.map(toDashboardItem) };
}

// System item types in their seeded order, with the user's item count for each.
export async function getSystemItemTypes(userId: string): Promise<SidebarItemType[]> {
  const types = await db.itemType.findMany({
    where: { isSystem: true },
    select: {
      id: true,
      slug: true,
      name: true,
      icon: true,
      color: true,
      _count: { select: { items: { where: { userId } } } },
    },
  });

  const order = SYSTEM_ITEM_TYPES.map((type) => type.slug as string);

  return types
    .map(({ _count, ...type }) => ({
      ...type,
      proOnly: SYSTEM_ITEM_TYPES.some((system) => system.slug === type.slug && system.proOnly),
      itemCount: _count.items,
    }))
    .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
}

export async function getItemStats(userId: string): Promise<ItemStats> {
  const [items, favoriteItems] = await Promise.all([
    db.item.count({ where: { userId } }),
    db.item.count({ where: { userId, isFavorite: true } }),
  ]);

  return { items, favoriteItems };
}

export interface ItemDetail {
  id: string;
  title: string;
  description: string | null;
  contentType: "TEXT" | "URL" | "FILE";
  content: string | null;
  language: string | null;
  url: string | null;
  fileName: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  type: DashboardItemType;
  tags: string[];
  collections: { id: string; name: string }[];
}

const itemDetailSelect = {
  id: true,
  title: true,
  description: true,
  contentType: true,
  content: true,
  language: true,
  url: true,
  fileName: true,
  isFavorite: true,
  isPinned: true,
  createdAt: true,
  updatedAt: true,
  type: { select: { slug: true, name: true, icon: true, color: true } },
  tags: { select: { name: true }, orderBy: { name: "asc" } },
  collections: {
    select: { collection: { select: { id: true, name: true } } },
    orderBy: { collection: { name: "asc" } },
  },
} satisfies Prisma.ItemSelect;

type SelectedItemDetail = Prisma.ItemGetPayload<{ select: typeof itemDetailSelect }>;

function toItemDetail({
  createdAt,
  updatedAt,
  tags,
  collections,
  ...item
}: SelectedItemDetail): ItemDetail {
  return {
    ...item,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    tags: tags.map((tag) => tag.name),
    collections: collections.map(({ collection }) => collection),
  };
}

// One of the user's items with everything the item drawer shows.
// Returns null when the item doesn't exist or belongs to someone else.
export async function getItemDetail(userId: string, id: string): Promise<ItemDetail | null> {
  const item = await db.item.findFirst({ where: { id, userId }, select: itemDetailSelect });
  return item ? toItemDetail(item) : null;
}

// Tag relation input that links the given tag names to an item, creating the
// user's missing tags.
function connectUserTags(userId: string, names: string[]) {
  return names.map((name) => ({
    where: { userId_name: { userId, name } },
    create: { name, userId },
  }));
}

// Creates an item of a system type for the user and returns its detail. Only
// writes the fields its type allows. Returns null when the type doesn't exist
// (e.g. the system types haven't been seeded).
export async function createItem(userId: string, input: CreateItemInput): Promise<ItemDetail | null> {
  const type = await db.itemType.findFirst({
    where: { slug: input.type, isSystem: true },
    select: { id: true },
  });
  if (!type) return null;

  const fields = creatableItemFields(input.type);
  const item = await db.item.create({
    data: {
      userId,
      typeId: type.id,
      contentType: creatableContentType(input.type),
      title: input.title,
      description: input.description,
      content: fields.content ? input.content : null,
      language: fields.language ? input.language : null,
      url: fields.url ? input.url : null,
      // Creating counts as using, so the new item leads "Recent items".
      lastUsedAt: new Date(),
      tags: { connectOrCreate: connectUserTags(userId, input.tags) },
    },
    select: itemDetailSelect,
  });

  return toItemDetail(item);
}

// Updates one of the user's items and returns its new detail. Only writes the
// fields its type can edit, and replaces its tags with the given names (creating
// the user's missing tags). Returns null when the item doesn't exist or belongs
// to someone else.
export async function updateItem(
  userId: string,
  id: string,
  input: UpdateItemInput,
): Promise<ItemDetail | null> {
  const existing = await db.item.findFirst({
    where: { id, userId },
    select: { contentType: true, type: { select: { slug: true } } },
  });
  if (!existing) return null;

  const fields = editableItemFields(existing);
  const item = await db.item.update({
    where: { id, userId },
    data: {
      title: input.title,
      description: input.description,
      ...(fields.content && { content: input.content }),
      ...(fields.language && { language: input.language }),
      ...(fields.url && { url: input.url }),
      tags: { set: [], connectOrCreate: connectUserTags(userId, input.tags) },
    },
    select: itemDetailSelect,
  });

  return toItemDetail(item);
}

// Permanently deletes one of the user's items. Its collection links and tag
// links go with it. Returns false when the item doesn't exist or belongs to
// someone else.
export async function deleteItem(userId: string, id: string): Promise<boolean> {
  const { count } = await db.item.deleteMany({ where: { id, userId } });
  return count > 0;
}
