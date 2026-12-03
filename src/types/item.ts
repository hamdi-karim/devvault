import type { DashboardItemType } from "@/lib/db/items";

// What a card already knows about an item, so the drawer header renders
// immediately while the full detail loads.
export interface ItemSummary {
  id: string;
  title: string;
  type: DashboardItemType;
}

// alreadyDeleted: the item was gone before this request (e.g. deleted in another tab).
export interface DeleteItemResult {
  alreadyDeleted: boolean;
}
