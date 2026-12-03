import type { DashboardItemType } from "@/lib/db/items";

// What a card already knows about an item, so the drawer header renders
// immediately while the full detail loads.
export interface ItemSummary {
  id: string;
  title: string;
  type: DashboardItemType;
}
