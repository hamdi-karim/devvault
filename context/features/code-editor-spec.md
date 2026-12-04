# Code Editor Spec

## Overview
Add a CodeMirror 6 `CodeEditor` component for **snippet** and **command** items,
with a macOS-style header (window dots, language label, copy button).

## Tech
- Use `@uiw/react-codemirror`
- Theme: One Dark (`@codemirror/theme-one-dark`), always dark. Override the editor
  and gutter background to match the app's dark surface so it doesn't look pasted in
- Load the component with `next/dynamic` (`ssr: false`): it only appears after a click
  (drawer/dialog), so it must stay out of the initial page bundle

## Language resolution
- `language` is free text (e.g. `typescript`, `ts`, `bash`, `sh`, `dockerfile`), so
  resolve it with `@codemirror/language-data`: `LanguageDescription.matchLanguageName(languages, name)`
  (case-insensitive, matches names and aliases), then lazy `load()` the match
- Put the matching in a small helper (e.g. `src/lib/code-language.ts`) that returns the
  matched description (or null) and a display label; cover it with Vitest
- Header label is the matched language's display name (`ts` → "TypeScript");
  no match or empty → "Plain text" with no language extension
- Commands with no language render as `shell`. This is a **render-time fallback only**:
  never write `shell` to the database, and saving an untouched command keeps `language` empty
- In create/edit forms, changing the Language field re-highlights the editor immediately

## Scope
- Use `CodeEditor` for snippets and commands (create, edit, and detail views)
- Keep `Textarea` for notes, prompts, links, and other non-code types
- List/card previews stay as they are (`ItemCard`'s single truncated mono line):
  no CodeMirror and no new highlighting library (no Shiki) in this feature

## Component API
- `value: string`, `onChange?: (value: string) => void`
- `language?: string | null` (raw item value; resolution happens inside)
- `fallbackLanguage?: string` (commands pass `"shell"`)
- `readOnly?: boolean` (default false)
- `id?` / `aria-labelledby` (or `ariaLabel`) so the form label is tied to the editor
- Works as a controlled input inside the existing form

## Header
- macOS window dots (red/yellow/green), decorative only (`aria-hidden`)
- Language label (e.g. "TypeScript"), right-aligned next to copy button
- Copy button: copies full content; icon switches to a check + "Copied" for 2s;
  show error toast (Sonner) if clipboard fails. Disabled when content is empty or whitespace only
- In edit/create mode it copies the current (unsaved) value

## Detail view (drawer)
- Snippets and commands render a read-only `CodeEditor` instead of the `<pre>`
- The drawer action bar keeps its Copy button for every type, including snippets and
  commands (it stays in a fixed spot); the editor header's Copy is there as well
- Both Copy buttons behave the same (shared hook): check + "Copied" for 2s, error toast on failure
- No wrapping here either: long lines scroll horizontally inside the drawer
  (this replaces the current `whitespace-pre-wrap` for these types)

## Editor behavior
- Line numbers: on
- Line wrapping: off (horizontal scroll)
- `basicSetup` trimmed: autocompletion off, fold gutter off, search off;
  keep history, bracket matching, indent on input, selection drawing
- Read-only: `EditorView.editable.of(false)` (not just `readOnly`, which still shows a cursor);
  text stays selectable, no cursor, no active-line highlight. The content is still focusable
  (`tabindex="0"`) so keyboard users can reach it with Tab and scroll long lines with the arrow keys
- Edit: placeholder "Paste or write your code…", bracket matching, active-line highlight,
  Tab inserts 2 spaces (`indentUnit` of 2 spaces + `indentWithTab`)

## Keyboard & accessibility
- Esc inside the editor in edit mode must **not** close the drawer or dialog: stop the Escape event
  from reaching the Sheet/Dialog and use it to turn on CodeMirror's tab-focus mode
  (`temporarilySetTabFocusMode`), so Esc then Tab moves focus out of the editor.
  Esc pressed once focus has left the editor closes the drawer/dialog as usual.
  In the read-only view there are no edits to lose, so Esc closes the drawer directly
- Editor content gets an accessible name via `EditorView.contentAttributes`
  (`aria-label` / `aria-labelledby`), since `<label htmlFor>` can't target a contenteditable
- Field errors (`fieldErrors.content`) still render below the editor

## Sizing
- Height grows with content: min 120px (edit) / auto (read-only), max 400px
- Beyond max: vertical scroll with a thin custom scrollbar styled to match the theme
  (WebKit + Firefox `scrollbar-color`)
- The create dialog and the drawer must scroll internally on small screens (390px)
  when the editor is at max height; the page itself doesn't scroll or jump

## Testing
- Vitest: the language helper (exact names, aliases like `ts`/`sh`/`py`, case, empty,
  unknown → null/"Plain text", shell fallback)
- No component tests; verify the editor in the browser with Playwright

## Acceptance criteria
- Snippet/command forms use CodeEditor; other types still use Textarea
- Editor value saves and reloads correctly; commands without a language are not saved as `shell`
- `ts`, `bash`, `dockerfile` etc. highlight correctly and show the right label; unknown → "Plain text"
- Changing the Language field re-highlights live
- Copy works in both modes and shows feedback; disabled when empty; the action-bar Copy still works for every type
- Esc inside the editor does not close the drawer or dialog; Esc then Tab moves focus out
- Content over 400px scrolls inside the editor; the page doesn't jump; works at 390px
- No CodeMirror instances rendered in list views, and CodeMirror isn't in the initial page bundle
