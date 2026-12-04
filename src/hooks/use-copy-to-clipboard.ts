"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

const COPY_FEEDBACK_MS = 2000;

// Shared by every Copy button: `copied` is true for 2s after a successful
// copy, and a failed copy (e.g. clipboard access denied) shows an error toast.
export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      toast.error("Couldn't copy to the clipboard.");
    }
  }

  return { copied, copy };
}
