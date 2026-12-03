"use client";

import { useEffect, useState } from "react";

import type { ItemDetail } from "@/lib/db/items";
import type { ItemSummary } from "@/types/item";

interface ItemDetailResponse {
  success: boolean;
  data: ItemDetail | null;
  error: string | null;
}

interface LoadResult {
  request: ItemSummary;
  item: ItemDetail | null;
  error: string | null;
}

const LOAD_ERROR = "Couldn't load this item. Please try again.";
const SESSION_EXPIRED = "Your session expired. Sign in again to view this item.";

async function fetchItemDetail(id: string, signal: AbortSignal): Promise<ItemDetail> {
  const response = await fetch(`/api/items/${encodeURIComponent(id)}`, { signal });
  if (response.status === 401) throw new Error(SESSION_EXPIRED);
  const body = (await response.json().catch(() => null)) as ItemDetailResponse | null;
  if (!response.ok || !body?.data) throw new Error(body?.error ?? LOAD_ERROR);
  return body.data;
}

// Loads an item's full detail each time a new summary is passed in.
// The result is keyed by the summary object, so reopening an item refetches it.
export function useItemDetail(request: ItemSummary | null) {
  const [result, setResult] = useState<LoadResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();

    fetchItemDetail(request.id, controller.signal).then(
      (item) => setResult({ request, item, error: null }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : LOAD_ERROR;
        setResult({ request, item: null, error: message });
      },
    );

    return () => controller.abort();
  }, [request, attempt]);

  const current = result && result.request === request ? result : null;

  return {
    item: current?.item ?? null,
    error: current?.error ?? null,
    isLoading: request !== null && current === null,
    retry: () => {
      setResult(null);
      setAttempt((value) => value + 1);
    },
    // Shows an item returned by a save without fetching it again.
    replace: (item: ItemDetail) => {
      if (request) setResult({ request, item, error: null });
    },
  };
}
