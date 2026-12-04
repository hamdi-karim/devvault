"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";

export type { CodeEditorProps } from "@/components/items/CodeMirrorEditor";

// CodeMirror only renders in the drawer and the "New item" dialog, so it is
// loaded on demand (client only) and stays out of the initial page bundle.
export const CodeEditor = dynamic(
  () => import("@/components/items/CodeMirrorEditor").then((mod) => mod.CodeMirrorEditor),
  {
    ssr: false,
    loading: () => <Skeleton className="h-40 w-full rounded-xl" />,
  },
);
