# Understanding: Code Editor

Spec: `context/features/code-editor-spec.md` · Branch: `feature/code-editor`

Tick an item only after it has been **demonstrated** (restatement, correct quiz answer or drill), not just acknowledged.

## Stage 1: The problem

- [ ] Why snippets/commands needed a real editor (textarea: no highlighting, Tab leaves the field, no line numbers; detail view was a wrapped `<pre>`)
- [x] Why only snippets and commands (code types) and not prompts/notes/links
- [ ] The constraints: Next.js server components + a browser-only editor, bundle size, the existing controlled forms, Base UI `Sheet`/`Dialog` closing on Esc
- [ ] `language` is free text (max 50 chars), so it must be matched to a real language
- [ ] Alternatives considered: Monaco vs CodeMirror 6, Shiki static highlighting, a language `<select>` instead of free text

## Stage 2: The solution

### Loading and bundle
- [ ] Why `next/dynamic` with `ssr: false`, and what it does (separate chunk, client only, skeleton while loading)
- [ ] Why `fallbackLanguageForType` lives in `item-fields.ts` and not `code-language.ts` (an eager import pulled `@codemirror/state`/`view` into the first page load)

### Language resolution
- [ ] How `resolveCodeLanguage` works: plain-text names → exact name/alias → file extension → null
- [ ] Why no fuzzy matching (`text` → LaTeX) and why plain-text names are checked first (`text` is a LaTeX extension)
- [ ] Lazy parser loading: `description.load()`, `useLanguageSupport`, the `cancelled` flag, plain text until loaded
- [ ] Shell fallback for commands is render-only, never saved; it applies only when the language is empty, not when it's unknown

### Editor behaviour
- [ ] Controlled input: `value` + `onChange(string)` plugged into the existing `values` state; why `extensions` is memoized
- [ ] Theme override: why `&.cm-editor` selectors (specificity beats One Dark regardless of order)
- [ ] Sizing: max 400px on the editor, min 120px on content/gutter in edit mode, scroll inside
- [ ] Read-only: `editable={false}` vs `readOnly` (cursor), plus `tabindex="0"` and hidden cursor for keyboard scrolling
- [ ] Accessibility: `aria-labelledby` via `EditorView.contentAttributes` (no `htmlFor` on contenteditable), `aria-describedby`/`aria-invalid` for errors

### The Esc problem
- [ ] Why Esc was a bug risk (Base UI dismisses on Esc → drawer closes → unsaved edits lost)
- [ ] How the fix works: `Prec.highest` keymap, `temporarilySetTabFocusMode`, `stopPropagation: true` stops the native event before Base UI's `document` / React root listeners
- [ ] Why the guard applies only in edit mode

### Copy
- [ ] `useCopyToClipboard`: 2s `copied` state with effect cleanup, error toast, shared by both buttons; why both buttons were kept

### Edge cases
- [ ] Empty/whitespace content (Copy disabled), unknown language, parser chunk failing to load, very long lines, 390px width

### Testing
- [ ] What is unit-tested (language helper, `item-fields` helpers) and why components aren't; what was verified in the browser instead

### Interview drill (solution)
- [ ] Drill passed

## Stage 3: Broader context

- [ ] How the editor fits the drawer/create/edit flows and the server/client component split
- [ ] Performance impact and how it was measured (resource entries before/after opening the drawer)
- [ ] What it sets up for later phases (AI "Explain this code", import code from file, search)
- [ ] How you'd extend it (language picker, word-wrap toggle, light mode, more types, Shiki for cards)

### Interview drill (context)
- [ ] Drill passed

## Language notes

_Recurring mistakes and corrections, updated during sessions._

- Demonstrative/number agreement: "this specific types" → "these specific types"
- Vague nouns: "the parts that could include code" → "the types that can contain code"
- Naming a decision without the reason ("we had to choose between Monaco and CodeMirror"): always add "…and we chose X because …"

## Progress

- Session 1 (2026-12-04), paused during Stage 1 to complete the feature. Quiz passed on SSR (browser APIs), CodeMirror vs Monaco, and the Esc risk.
- Resume with the open Stage 1 questions: why not Shiki (static HTML, not an editable input) and why not a language dropdown; what the forms and the drawer lacked before (no line numbers, Tab left the field, wrapped `<pre>`). Then tick "constraints" once bundle size and the controlled-form fit are restated.

## Summary

_Filled in at the end of the session._
