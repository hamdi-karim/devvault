// Which optional fields an item can edit, based on its type. Shared by the edit
// form (which inputs to show) and the update query (which fields to write).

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
