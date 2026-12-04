import { Folder } from "lucide-react";

import { CodeEditor } from "@/components/items/CodeEditor";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItemDetail } from "@/lib/db/items";
import { formatDate } from "@/lib/format";
import { fallbackLanguageForType, isCodeItemType } from "@/lib/item-fields";
import { isHttpUrl } from "@/lib/url";

interface DetailSectionProps {
  label: string;
  children: React.ReactNode;
}

function DetailSection({ label, children }: DetailSectionProps) {
  return (
    <section className="space-y-2">
      <h3 className="text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
        {label}
      </h3>
      {children}
    </section>
  );
}

interface ItemContentProps {
  item: ItemDetail;
}

function ItemContent({ item }: ItemContentProps) {
  if (item.url) {
    return isHttpUrl(item.url) ? (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm break-all text-(--type-color) underline-offset-4 hover:underline"
      >
        {item.url}
      </a>
    ) : (
      <p className="text-sm break-all">{item.url}</p>
    );
  }

  if (item.content && isCodeItemType(item.type.slug)) {
    return (
      <CodeEditor
        value={item.content}
        language={item.language}
        fallbackLanguage={fallbackLanguageForType(item.type.slug)}
        readOnly
        ariaLabel={`${item.title} content`}
      />
    );
  }

  if (item.content) {
    return (
      <pre
        className={`rounded-xl border border-l-2 border-l-(--type-color)/60 bg-background/80 p-4 text-[13px] leading-relaxed whitespace-pre-wrap break-words text-foreground/90 ${
          item.language ? "font-mono" : "font-sans"
        }`}
      >
        {item.content}
      </pre>
    );
  }

  return item.fileName ? <p className="text-sm">{item.fileName}</p> : null;
}

interface DetailRowProps {
  label: string;
  children: React.ReactNode;
}

function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

interface ItemMetaProps {
  item: ItemDetail;
}

// Collections and the Created / Updated / Type box: read-only in both modes.
export function ItemMeta({ item }: ItemMetaProps) {
  return (
    <>
      {item.collections.length > 0 && (
        <DetailSection label="Collections">
          <div className="flex flex-wrap gap-1.5">
            {item.collections.map((collection) => (
              <Badge key={collection.id} variant="outline">
                <Folder />
                {collection.name}
              </Badge>
            ))}
          </div>
        </DetailSection>
      )}

      <DetailSection label="Details">
        <dl className="space-y-2.5 rounded-xl border bg-card p-4 text-sm">
          <DetailRow label="Created">{formatDate(new Date(item.createdAt))}</DetailRow>
          <DetailRow label="Updated">{formatDate(new Date(item.updatedAt))}</DetailRow>
          <DetailRow label="Type">
            <span className="font-medium text-(--type-color)">{item.type.name}</span>
          </DetailRow>
        </dl>
      </DetailSection>
    </>
  );
}

interface ItemDetailBodyProps {
  item: ItemDetail;
}

export function ItemDetailBody({ item }: ItemDetailBodyProps) {
  const hasContent = Boolean(item.url || item.content || item.fileName);

  return (
    <div className="space-y-6">
      {item.description && (
        <DetailSection label="Description">
          <p className="text-sm leading-relaxed text-foreground/90">{item.description}</p>
        </DetailSection>
      )}

      {hasContent && (
        <DetailSection label={item.url ? "URL" : "Content"}>
          <ItemContent item={item} />
        </DetailSection>
      )}

      {item.tags.length > 0 && (
        <DetailSection label="Tags">
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-mono">
                {tag}
              </Badge>
            ))}
          </div>
        </DetailSection>
      )}

      <ItemMeta item={item} />
    </div>
  );
}

export function ItemDetailSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-12" />
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-5 w-20" />
        </div>
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}
