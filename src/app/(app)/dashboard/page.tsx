import type { Metadata } from "next";

import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { ItemGrid } from "@/components/items/ItemGrid";
import { requireUserId } from "@/lib/auth/session";
import { getCollectionStats, getRecentCollections } from "@/lib/db/collections";
import { getItemStats, getPinnedItems, getRecentItems } from "@/lib/db/items";
import { pluralize } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard · DevVault",
};

const RECENT_COLLECTIONS_LIMIT = 6;
const RECENT_ITEMS_LIMIT = 10;

export default async function DashboardPage() {
  const userId = await requireUserId();
  const [recentCollections, collectionStats, pinnedItems, recentItems, itemStats] =
    await Promise.all([
      getRecentCollections(userId, RECENT_COLLECTIONS_LIMIT),
      getCollectionStats(userId),
      getPinnedItems(userId),
      getRecentItems(userId, RECENT_ITEMS_LIMIT),
      getItemStats(userId),
    ]);
  const stats = { ...itemStats, ...collectionStats };

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pluralize(stats.items, "item")} across {pluralize(stats.collections, "collection")}
        </p>
      </div>

      <StatsCards stats={stats} />

      <DashboardSection
        title="Recent collections"
        meta={pluralize(recentCollections.length, "collection")}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {recentCollections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      </DashboardSection>

      {pinnedItems.length > 0 && (
        <DashboardSection title="Pinned" meta={pluralize(pinnedItems.length, "item")}>
          <ItemGrid items={pinnedItems} />
        </DashboardSection>
      )}

      <DashboardSection title="Recent items" meta={pluralize(recentItems.length, "item")}>
        <ItemGrid items={recentItems} />
      </DashboardSection>
    </div>
  );
}
