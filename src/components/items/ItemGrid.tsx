import { ItemCard } from "@/components/dashboard/ItemCard";
import type { DashboardItem } from "@/lib/db/items";

interface ItemGridProps {
  items: DashboardItem[];
}

export function ItemGrid({ items }: ItemGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
