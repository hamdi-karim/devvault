// Which optional fields an item can edit, based on its type. Shared by the edit
// form (which inputs to show) and the update query (which fields to write).

import {
  CREATABLE_ITEM_TYPE_SLUGS,
  type CreatableItemTypeSlug,
  SYSTEM_ITEM_TYPES,
} from "@/lib/constants/item-types";

const LANGUAGE_TYPE_SLUGS = new Set(["snippets", "commands"]);

export interface EditableItemFields {
  content: boolean;
  language: boolean;
  url: boolean;
}

export interface ItemFieldsSource {
  contentType: "TEXT" | "URL" | "FILE";
  type: { slug: string };
}

export function editableItemFields({ contentType, type }: ItemFieldsSource): EditableItemFields {
  return {
    content: contentType === "TEXT",
    language: contentType === "TEXT" && LANGUAGE_TYPE_SLUGS.has(type.slug),
    url: contentType === "URL",
  };
}

// Content type of a creatable system type, from SYSTEM_ITEM_TYPES.
export function creatableContentType(slug: CreatableItemTypeSlug): "TEXT" | "URL" {
  const type = SYSTEM_ITEM_TYPES.find((systemType) => systemType.slug === slug);
  return type?.contentType === "URL" ? "URL" : "TEXT";
}

// Which optional fields the "New item" dialog shows (and the create query
// writes) for a creatable type.
export function creatableItemFields(slug: CreatableItemTypeSlug): EditableItemFields {
  return editableItemFields({ contentType: creatableContentType(slug), type: { slug } });
}

const DEFAULT_CREATABLE_TYPE: CreatableItemTypeSlug = "snippets";

// Type the "New item" dialog starts on: the page's type on /items/<type> when
// it can be created there, otherwise the default.
export function defaultCreatableType(pathname: string | null): CreatableItemTypeSlug {
  const slug = pathname?.match(/^\/items\/([^/]+)\/?$/)?.[1];
  const creatable = CREATABLE_ITEM_TYPE_SLUGS.find((type) => type === slug);
  return creatable ?? DEFAULT_CREATABLE_TYPE;
}
