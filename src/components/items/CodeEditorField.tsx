"use client";

import { CodeEditor } from "@/components/items/CodeEditor";
import { Label } from "@/components/ui/label";

interface CodeEditorFieldProps {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  language: string;
  fallbackLanguage?: string;
  error?: string;
}

// CodeEditor counterpart of TextareaField: label, inline error, aria wiring.
// The editor is a contenteditable, so the label is tied via aria-labelledby.
export function CodeEditorField({ name, label, error, ...props }: CodeEditorFieldProps) {
  const labelId = `${name}-label`;
  const errorId = `${name}-error`;

  return (
    <div className="grid min-w-0 gap-2">
      <Label id={labelId}>{label}</Label>
      <CodeEditor
        {...props}
        ariaLabelledBy={labelId}
        ariaDescribedBy={error ? errorId : undefined}
        invalid={Boolean(error)}
      />
      {error && (
        <p id={errorId} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
