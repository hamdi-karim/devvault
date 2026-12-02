import { File } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ItemGrid } from "@/components/items/ItemGrid";
import { requireUserId } from "@/lib/auth/session";
import { SYSTEM_ITEM_TYPES } from "@/lib/constants/item-types";
import { getItemsByType } from "@/lib/db/items";
import { pluralize } from "@/lib/format";
import { ITEM_TYPE_ICONS } from "@/lib/item-type-icons";
import { typeColorVar } from "@/lib/type-color";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/items/[type]">): Promise<Metadata> {
  const { type } = await props.params;
  const systemType = SYSTEM_ITEM_TYPES.find((system) => system.slug === type);
  return { title: `${systemType ? `${systemType.name}s` : "Items"} · DevVault` };
}

export default async function ItemsByTypePage(props: PageProps<"/items/[type]">) {
  const [{ type: slug }, userId] = await Promise.all([props.params, requireUserId()]);
  const result = await getItemsByType(userId, slug);
  if (!result) notFound();

  const { type, items } = result;
  const Icon = ITEM_TYPE_ICONS[type.icon] ?? File;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div style={typeColorVar(type.color)}>
        <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight">
          <Icon className="size-7 text-(--type-color)" />
          {type.name}s
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pluralize(items.length, type.name.toLowerCase())}
        </p>
      </div>

      {items.length > 0 ? (
        <ItemGrid items={items} />
      ) : (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          No {type.name.toLowerCase()}s yet.
        </div>
      )}
    </div>
  );
}
