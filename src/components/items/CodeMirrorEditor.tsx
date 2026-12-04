"use client";

import { temporarilySetTabFocusMode } from "@codemirror/commands";
import type { LanguageSupport } from "@codemirror/language";
import { Prec } from "@codemirror/state";
import { oneDark } from "@codemirror/theme-one-dark";
import CodeMirror, { EditorView, type Extension, keymap } from "@uiw/react-codemirror";
import { Check, Copy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { codeLanguageLabel, resolveCodeLanguage } from "@/lib/code-language";

const EDIT_MIN_HEIGHT = "120px";
const MAX_HEIGHT = "400px";
const SCROLLBAR_THUMB = "rgb(255 255 255 / 0.18)";

export interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  // The item's raw language; resolved to a CodeMirror language inside.
  language?: string | null;
  // Used when `language` is empty (commands pass "shell"); never saved.
  fallbackLanguage?: string;
  readOnly?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  invalid?: boolean;
}

// One Dark on the app's own surface: transparent editor and gutters (the
// wrapper provides the background), the app's mono font, a thin scrollbar.
// "&.cm-editor" selectors outrank One Dark's "&" rules regardless of order.
const surfaceTheme = EditorView.theme({
  "&.cm-editor": { backgroundColor: "transparent", fontSize: "13px" },
  "&.cm-editor.cm-focused": { outline: "none" },
  "&.cm-editor .cm-gutters": {
    backgroundColor: "transparent",
    borderRight: "1px solid rgb(255 255 255 / 0.06)",
  },
  "&.cm-editor .cm-activeLine, &.cm-editor .cm-activeLineGutter": {
    backgroundColor: "rgb(255 255 255 / 0.04)",
  },
  ".cm-scroller": {
    fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
    lineHeight: "1.6",
    overflow: "auto",
    scrollbarWidth: "thin",
    scrollbarColor: `${SCROLLBAR_THUMB} transparent`,
  },
  ".cm-scroller::-webkit-scrollbar": { width: "8px", height: "8px" },
  ".cm-scroller::-webkit-scrollbar-track": { background: "transparent" },
  ".cm-scroller::-webkit-scrollbar-thumb": { background: SCROLLBAR_THUMB, borderRadius: "4px" },
  ".cm-scroller::-webkit-scrollbar-corner": { background: "transparent" },
});

// Grows with content up to the max, then scrolls inside the editor.
function sizeTheme(readOnly: boolean): Extension {
  return EditorView.theme({
    "&": { maxHeight: MAX_HEIGHT },
    ".cm-content, .cm-gutter": { minHeight: readOnly ? "0" : EDIT_MIN_HEIGHT },
  });
}

// Esc must not reach the drawer/dialog (which would close and discard edits):
// stop it here and turn on tab-focus mode, so Esc then Tab leaves the editor.
const escapeToTabFocus = Prec.highest(
  keymap.of([{ key: "Escape", run: temporarilySetTabFocusMode, stopPropagation: true }]),
);

// Read-only content is focusable (for keyboard scrolling) but shows no cursor.
const hideCursor = EditorView.theme({ ".cm-cursorLayer": { display: "none" } });

// Loads the resolved language's parser on demand; null until loaded (and for plain text).
function useLanguageSupport(language: string | null | undefined, fallback?: string) {
  const description = useMemo(() => resolveCodeLanguage(language, fallback), [language, fallback]);
  const [loaded, setLoaded] = useState<{ name: string; support: LanguageSupport } | null>(null);

  useEffect(() => {
    if (!description || description.support) return;
    let cancelled = false;
    description
      .load()
      .then((support) => {
        if (!cancelled) setLoaded({ name: description.name, support });
      })
      .catch(() => {
        // Parser chunk failed to load: keep showing plain text.
      });
    return () => {
      cancelled = true;
    };
  }, [description]);

  const support =
    description?.support ?? (loaded && loaded.name === description?.name ? loaded.support : null);
  return { label: codeLanguageLabel(description), support };
}

interface CopyCodeButtonProps {
  value: string;
}

function CopyCodeButton({ value }: CopyCodeButtonProps) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      onClick={() => copy(value)}
      disabled={!value.trim()}
      aria-label={copied ? "Copied" : "Copy code"}
      className="text-muted-foreground hover:text-foreground"
    >
      {copied ? <Check className="text-emerald-500" /> : <Copy />}
      {copied && "Copied"}
    </Button>
  );
}

export function CodeMirrorEditor({
  value,
  onChange,
  language,
  fallbackLanguage,
  readOnly = false,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
  invalid,
}: CodeEditorProps) {
  const { label, support } = useLanguageSupport(language, fallbackLanguage);

  const extensions = useMemo(() => {
    const attributes: Record<string, string> = {};
    if (ariaLabel) attributes["aria-label"] = ariaLabel;
    if (ariaLabelledBy) attributes["aria-labelledby"] = ariaLabelledBy;
    if (ariaDescribedBy) attributes["aria-describedby"] = ariaDescribedBy;
    if (invalid) attributes["aria-invalid"] = "true";
    // Read-only content isn't focusable by default; without this, keyboard
    // users can't scroll to the end of long (unwrapped) lines.
    if (readOnly) attributes.tabindex = "0";

    return [
      surfaceTheme,
      sizeTheme(readOnly),
      // Esc only needs guarding while editing; read-only lets it close the drawer.
      readOnly ? hideCursor : escapeToTabFocus,
      EditorView.contentAttributes.of(attributes),
      ...(support ? [support] : []),
    ];
  }, [ariaLabel, ariaLabelledBy, ariaDescribedBy, invalid, readOnly, support]);

  return (
    <div
      className={`overflow-hidden rounded-xl border bg-background/80 ${
        invalid ? "border-destructive" : "focus-within:border-ring"
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b px-3 py-1.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{label}</span>
          <CopyCodeButton value={value} />
        </div>
      </div>
      <CodeMirror
        value={value}
        onChange={onChange}
        theme={oneDark}
        extensions={extensions}
        editable={!readOnly}
        readOnly={readOnly}
        placeholder={readOnly ? undefined : "Paste or write your code…"}
        indentWithTab={!readOnly}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          autocompletion: false,
          completionKeymap: false,
          searchKeymap: false,
          highlightSelectionMatches: false,
          lintKeymap: false,
          foldKeymap: false,
          highlightActiveLine: !readOnly,
          highlightActiveLineGutter: !readOnly,
          tabSize: 2,
        }}
      />
    </div>
  );
}
