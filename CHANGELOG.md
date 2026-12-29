# Changelog

All notable user-facing changes to HwanNote are documented here.

This project follows [Semantic Versioning](https://semver.org/) and commit messages use the
[Conventional Commits](https://www.conventionalcommits.org/) style.

## [Unreleased]

## [0.9.23] - 2026-12-29

### Fixed

- On Windows, the note editor keeps the caret in place if WebView2 loses
  the selection or moves it to another line during Korean text input. A
  window move or resize near the last keystroke no longer triggers a focus
  refresh during a pause between syllables.
- When a save conflict creates a recovery copy, the editor keeps the current
  text and cursor position throughout the switch, including a syllable
  still being composed.

### Validation note

- Tested new and saved notes in Windows WebView2 with simulated Korean IME
  input and a mock storage backend. These tests reproduced the cursor and
  focus failures by triggering selection changes and focus loss. The original
  intermittent trigger on a physical keyboard remains unconfirmed.

## [0.9.22] - 2026-11-01

### Fixed

- Focus restoration after closing a popup or rearranging existing split-view
  editors now waits until the window is visible and active. A different control
  focused while restoration is pending keeps focus. Clicking another editor or
  control while restoration is pending also takes priority over it.
- When the two split-view panes swap notes, the editor you were typing in now
  keeps its cursor and selection, including inside a table cell or a toggle and
  a selection of table cells or a horizontal line. Previously the cursor could
  jump to the start of the note, and the next text you typed went there. This
  resolves the known limitation noted for 0.9.21.
- When a background reload or a similar change rearranges the split view, the
  editor that stays on screen no longer takes keyboard focus from a sidebar,
  toolbar, or title bar control, a tab, a menu, or a dialog. Text fields already
  kept focus. A note you pick yourself with a tab, the sidebar, or a tab
  shortcut, including by dragging, closing, or unsplitting tabs, still gets
  focus as before.

### Validation note

- Automated tests run the real TipTap editor in jsdom and cover the focus rules
  for split view changes, focus restoration while the window is inactive, and
  the cursor fix for swapped panes. The fixes have not yet been verified in the
  Windows (WebView2) app.

## [0.9.21] - 2026-11-01

### Fixed

- Keep the editors that stay on screen when the split view changes. Opening a
  second note beside the current one, closing or unsplitting one side, a reload
  that removes the other note, or a note moving to the other pane no longer
  recreates those editors. Their cursor position, selection, and undo history
  are kept, and the editor you were typing in stays focused unless a newly
  opened note takes focus, as before. When the split ends because the side that
  had focus was closed, unsplit, or removed by a reload, the remaining editor
  takes focus at its previous cursor position instead of the end. Known
  limitation: when the two panes swap notes, a cursor inside a table cell may
  not stay in place.
- With three or more notes open, closing the left note (or a reload removing
  it) while you type in the right one no longer moves focus and the active tab
  to the note that opens in the right pane. The note you were typing in moves to
  the left pane and keeps focus.
- Stop re-rendering the whole window on every storage folder status check
  (every five seconds and when the window regains focus) when nothing changed.
  The app now updates only when the folder or its availability changes.
- Changing the app language no longer recreates the open editors. Their cursor
  position, selection, undo history, and focus are kept, and the placeholder of
  an empty note switches to the new language right away.
- Closing a link or table popup by clicking another field, button, or the other
  split-view editor no longer pulls focus back into the editor you left.
  Pressing Escape in a link popup still returns focus to the editor, and
  cancelling a link edit now does too.
- A link popup no longer closes while you type a URL that is too long for its
  field and scrolls inside it. Scrolling outside the popup still closes it.
- Closing the link popup by clicking the toolbar link button again now returns
  focus to the editor. Before, keyboard focus was lost until you clicked the
  note.
- While the table size popup is open, an Escape press that belongs to IME
  composition (such as Korean input) no longer closes the popup.
- While you edit a link from the link bubble, clicking its URL or display name
  field no longer moves focus into the note.

### Validation note

- Automated tests run the real TipTap editor in jsdom and cover the split view
  changes, language changes, and popup focus handling. The fixes have not yet
  been verified in the Windows (WebView2) app.

## [0.9.20] - 2026-10-31

### Fixed

- Keep keyboard focus in the editor while typing on Windows. The IME position
  refresh added in 0.9.18 now ignores move notifications that leave the window
  in place, and typing or IME composition cancels a pending refresh. A refresh
  after the window moves, resizes, or changes DPI runs only if there has been
  no input for at least one second. After a refresh, focus returns to the same
  editor right away, or when the window becomes active again if it was hidden
  or lost focus in the meantime. It stays where it is if that editor has been
  closed or replaced, or if focus has moved to another control.

### Validation note

- Automated tests cover the refresh timing and focus restoration. The fix still
  needs verification on the affected dual-monitor Windows setup with Korean IME
  input, where the focus loss was reported.

## [0.9.19] - 2026-10-23

### Fixed

- Detect calendar changes made by another device or application before saving.
  Keep conflicting edits in a local recovery copy before reloading, and skip
  shutdown writes when the calendar has not changed locally.
- Keep cloud note identities and calendar links when an index arrives before
  its Markdown files. New note files also carry identity metadata so their IDs,
  creation dates, and pin state can be recovered if the files arrive first.
- Preserve two-space indentation, emphasis next to punctuation, and toggles
  nested inside lists or quotes when saving and reopening Markdown notes.
- Keep folder creation and renaming active while Korean IME confirmation keys
  are composing text.
- Add manual update checks in Settings and persistent retry actions for failed
  update checks, downloads, and installations. Installation retries still save
  notes and calendar data before invoking the installer.

### Upgrade note

- Update all devices editing a shared cloud library to 0.9.19 or newer. Older
  clients do not understand the new note identity comments and deletion records.
- For files deliberately deleted outside HwanNote, the recovery panel can
  acknowledge the exact missing list after confirmation and an index backup.

## [0.9.18] - 2026-10-09

### Fixed

- Keep the current editor, cursor, and undo history when save conflicts or cloud
  recovery move an in-progress draft into a recovery copy. Background conflicts
  no longer switch away from the note being edited, including split panes.
- Show automatic storage and recovery notifications inline without taking
  keyboard focus away from typing.
- Avoid replacing equivalent editor documents just because JSON property order
  or default attribute representation differs.
- Keep Tab and Shift+Tab inside the editor when a list item cannot be indented
  or there is no indentation to remove.
- Ignore application shortcuts and confirmation keys while an IME is composing
  text, including the legacy composing key code used by Windows.
- Refresh the focused editor's IME anchor after Windows window geometry changes,
  waiting until composition ends and preserving selection and scroll position.

### Validation note

- Automated tests cover composition handling, document and selection preservation,
  undo/redo, and focus recovery. The reported Korean preedit display delay still
  needs verification on the affected dual-monitor Windows setup.

## [0.9.17] - 2026-10-03

### Fixed

- Preserve external note edits by checking the loaded file digest before saving
  or deleting. Conflicting edits are retained in a separate copy.
- Lock editing throughout library switches and the final update installation
  step. Failed or returning installers restore normal save-before-close checks.
- Keep writes blocked if reloading a changed library fails, until a successful
  retry restores an authoritative view of its notes and calendar.
- Preserve Shift+Enter in TXT files, literal checklist markers, empty paragraphs,
  and nested checklist paragraphs when saving and reopening notes.
- Remember a library note's Text format without interpreting its contents as
  Markdown, including trailing whitespace and line breaks.
- Focus the imported TXT note so subsequent edits apply to the file just opened.
- Restrict table cells to supported text formatting so nested blocks cannot
  silently lose their structure when saved as Markdown.
- Validate individual calendar items and preserve the original file for recovery
  when nested data is damaged. Failed reloads retain the previous calendar view.
- Save external TXT files and configuration through synchronized temporary files
  and atomic replacement. Invalid configuration blocks access instead of silently
  switching to the default library.
- Recover interrupted cloud copies with the autosave journal, keeping original
  note IDs and pin state without creating duplicate notes on retry.
- Keep Tauri JavaScript and Rust package versions compatible, and check the
  installed versions in platform verification and release workflows.

### Security

- Update the editor to Tiptap 3 and refresh Markdown, Vite, Vitest, and transitive
  dependencies to address the dependency audit findings.

## [0.9.16] - 2026-09-26

### Fixed

- **Checklist checkboxes follow line spacing and font size.** Checkboxes stay
  centered on the first text line for single-line, wrapped, nested, and empty
  checklist items.

## [0.9.15] - 2026-09-07

Preserves edits across startup and shutdown, makes folder changes recoverable,
and fixes calendar and Markdown editing regressions.

### Fixed

- **Folder deletion preserves files added outside the app.** Unindexed Markdown
  notes and other files are moved out of the deleted folder without losing their
  contents or extensions. Files arriving during cleanup are left intact.
- **Interrupted folder changes recover consistently.** Folder renames and the
  file moves used by folder deletion keep their original note IDs, pin state,
  and calendar links across index failures and retries.
- **Typing during startup survives library loading.** Initial hydration merges
  the loaded session with notes created or edited while the library is loading.
- **Shutdown waits for the latest note edits.** Changes made while calendar or
  note saves are pending are saved before the app exits.
- **Cancelled actions resume autosave.** Cancelling a close request or closing
  another tab no longer leaves dirty library notes without a save timer.
- **Inbox tasks remain editable after setting a due date.** Completion, text
  edits, deletion, and due-date changes use the correct Inbox actions in every
  task section.
- **Calendar inputs respect Korean IME composition.** Enter used to finish
  composing text no longer submits a task or commits an edit prematurely.
- **Markdown preserves literal text after Shift+Enter.** Text after a hard
  break is protected from being reinterpreted as headings or lists when the
  note is reopened.
- **Escaped `<br>` text stays literal.** Headings, table cells, and toggle
  summaries distinguish typed text from serialized hard breaks.
- **Failed Linux updates do not restart the app.** Installation errors leave
  the running app open so the error can be handled without a forced restart.

### Development

- Frontend and Rust regression suites run in Windows and Ubuntu verification and before
  both Windows and Linux release builds.
- Releases remain drafts until both platform builds succeed.

## [0.9.14] - 2026-08-20

Makes automatic note saving recoverable across note-file, path, cleanup, and
index failures.

### Fixed

- **Autosave is now a durable transaction.** Note and index payloads are staged
  in unique same-directory files, fully written and synchronized, then advanced
  through a four-phase journal before superseded data is removed.
- **Startup deterministically repairs interrupted saves.** Journal replay runs
  before ordinary library scanning, preserving the original note ID, creation
  time, title metadata, pin state, and final path instead of importing a
  partial destination as a second note.
- **Retries converge without debris.** Temp creation, write, sync, publication,
  index replacement, old-file cleanup, and journal cleanup failures roll back
  or forward from one bounded transaction rather than creating `-2`/`-3`
  duplicates, orphan Markdown files, or stale index entries.
- **Cleanup failures are never hidden.** A failed old-path deletion remains an
  explicit `index_published` recovery step; changed external content fails
  closed through trusted-path and SHA-256 identity checks.
- **Atomic replacement is platform-aware.** Unix uses same-directory rename and
  directory synchronization, while Windows explicitly uses write-through
  `ReplaceFileW`; link/reparse swaps and blocked replacements are covered by
  regression tests.
- **Recovery guarantees are documented.** The commit point, journal-name
  authority rules, restart procedure, and process-crash versus sudden-power or
  cloud-filesystem limits are described in
  `docs/note-autosave-transactions.md`.

## [0.9.13] - 2026-08-20

Hardens the note-library boundary against symbolic-link and Windows junction
escapes.

### Security

- **Library I/O is anchored to one canonical root.** Scans, note reads and
  writes, folder mutations, deletes, calendar files, and migrations resolve
  targets beneath the canonical library identity and fail closed on escapes.
- **Links inside a library are rejected.** Linux symbolic links and every
  Windows reparse point, including junctions, are never traversed, overwritten,
  renamed, or recursively deleted.
- **Recursive scans are cycle-safe.** Canonical directory identities are
  visited at most once, preventing self- and ancestor-link scan loops.
- **Destructive operations revalidate targets.** Autosave replacement, note
  deletion, folder rename/delete, index replacement, and migration copy paths
  are checked again immediately before mutation; folder deletion no longer
  relies on recursive deletion that could cross a link boundary.
- **Cross-platform regressions are covered.** Tests exercise outside-root
  directory links, file-link overwrite/delete attempts, cycles, normal nested
  folders, migration boundaries, and permission-aware link-test skips without
  deleting external sentinels.

## [0.9.12] - 2026-08-20

Prevents incomplete note-library scans from being mistaken for file deletions.

### Fixed

- **Note scans now fail closed.** Directory, entry, Markdown read, metadata,
  symlink, and reparse-point failures are surfaced with their path and cause;
  incomplete scans cannot reconcile or rewrite the note index.
- **Corrupt indexes remain recoverable.** Invalid index bytes are copied to a
  unique protected backup, the original is left untouched, and note, folder,
  delete, save, and migration writes remain blocked until recovery.
- **Metadata and calendar links survive partial loads.** Existing note IDs,
  creation times, pin state, folders, and calendar `noteLinks` are retained;
  automatic orphan cleanup runs only after an authoritative complete scan.
- **Recovery is visible and retryable.** A persistent localized panel reports
  the failing operation, path, cause, and backup location, then resumes loading
  and autosave only after a successful rescan.
- **Real deletions still reconcile.** A complete scan continues to remove only
  index entries and calendar links whose Markdown files are actually gone.

## [0.9.11] - 2026-08-20

Completes the unavailable custom-storage recovery flow introduced in 0.9.10.

### Fixed

- **Recovered startup fully resumes the app.** Retrying, resetting, selecting a
  new folder, or switching to an available cloud library after a blocked launch
  now finalizes hydration and processes pending external file-open requests.
- **Cloud status remains independent.** Provider and active-source status stay
  available when a custom local directory is disconnected; an unresolved local
  target is represented separately instead of failing the cloud status command.
- **Reconnect detection is visible.** Polling and window-focus checks now show
  when the configured directory has returned and wait for an explicit library
  reload without changing the saved path.

## [0.9.10] - 2026-08-20

Fixes a library-splitting risk where a temporarily disconnected custom local
storage path could silently redirect new data into the default Documents folder.

### Fixed

- **Custom storage availability is explicit.** HwanNote now distinguishes an
  unset path, an available custom path, and a configured but unavailable path
  without changing the existing `config.json` format.
- **Unavailable paths fail closed.** Note and calendar loads, saves, folder
  changes, recovery copies, and migrations stop instead of creating or writing
  a second library under Documents.
- **Reconnects restore the configured library.** The original path remains in
  configuration while a drive is disconnected and becomes usable again when
  the directory reappears; changing storage still requires an explicit reset
  or folder selection.
- **Recovery guidance is localized.** Persistent Korean and English UI shows
  the expected path and offers retry, folder selection, and explicit reset
  actions.
- **Cloud fallback remains separate.** A missing cloud directory uses
  `local_fallback` only when the configured local library is available, while a
  custom local-path failure is reported independently.

## [0.9.9] - 2026-08-12

Fixes an update-install data-loss risk where HwanNote could release its close
guard before pending calendar and note writes had finished.

### Fixed

- **Update installation now fails closed on calendar save problems.** HwanNote
  waits for the guarded calendar save and does not start installation when the
  save is blocked or fails.
- **All note writes drain before restart.** Pending title drafts, debounced
  autosaves, dirty notes, and already-running per-note save tasks are completed
  before the updater receives permission to close the app.

## [0.9.8] - 2026-08-12

Fixes a calendar data-loss race where automatic cloud recovery could reload the
cloud calendar before a pending local edit reached its delayed autosave.

### Fixed

- **Cloud recovery serializes calendar writes and reloads.** Recovery now pauses
  calendar mutations, waits for an active save, and flushes pending fallback
  edits to their original local source before reading the restored cloud file.
- **Local changes receive a durable recovery copy.** Calendar edits at risk
  during a source transition are preserved in a uniquely named local recovery
  file without overwriting either the local or cloud `calendar.json`.
- **Unsafe recovery attempts fail closed.** A failed source save, recovery-copy
  write, corrupt load, or non-cloud reload keeps recovery pending and leaves the
  current note library untouched for a safe retry.
- **Recovery copies are bounded and deduplicated.** Repeated retries reuse an
  identical recovery file, while size and retention limits prevent uncontrolled
  disk growth.

## [0.9.7] - 2026-08-12

Fixes a data-loss risk where changing the interface language could reload the
note library, cancel a pending autosave, and replace an unsaved library tab with
its older on-disk copy.

### Fixed

- **Language changes no longer reload notes.** Initial note hydration now runs
  once independently of locale-aware display sorting, including under React
  Strict Mode.
- **Reloads preserve edits made during I/O.** Before an intentional library
  reload, dirty tabs are saved; edits that race with a same-source reload stay
  in place and resume autosaving afterward.
- **Source changes fail closed or recover conflicts.** A reload is refused when
  dirty tabs cannot be saved, while edits made during a real storage-source
  transition are retained as unsaved recovery tabs instead of being overwritten.

## [0.9.6] - 2026-08-12

Fixes a cloud-sync data-loss risk where deleting a cloud note or changing its
folder after the cloud directory disappeared could target a same-ID note or
folder in local fallback storage instead.

### Fixed

- **Library mutations stay bound to their load source.** Note deletion and
  folder creation, rename, and deletion now carry the library's resolved
  `loadedFrom` value into Rust and never recalculate a fallback destination.
- **Unavailable cloud targets fail closed.** A mutation for a cloud-loaded
  library is rejected when cloud storage is unavailable, leaving any same-ID
  local note and matching local folder untouched.
- **Recovery pauses note and folder changes.** HwanNote blocks destructive and
  folder-changing actions while cloud recovery or a library transition is in
  progress, and rechecks the captured source after confirmation dialogs before
  invoking the filesystem command.

## [0.9.5] - 2026-08-11

Fixes a calendar corruption recovery bug where a malformed `calendar.json` could
be treated like an empty calendar and then overwritten on exit before the user
had a chance to recover or explicitly reset it.

### Fixed

- **Corrupt calendars stay blocked until recovery.** Parse failures now keep
  the calendar in a dedicated recovery state instead of silently converting it
  into a writable empty calendar.
- **Reload and reset clear the recovery guard explicitly.** Successfully
  reloading from disk releases the write guard, and the empty-calendar reset
  path now uses a dedicated recovery command that clears the guard after a
  confirmed reset.
- **The calendar page shows recovery actions.** When the calendar cannot be
  read, the calendar view now presents the source path, backup path, and
  recovery actions instead of exposing the normal editing UI.

## [0.9.4] - 2026-08-11

Fixes a cloud-sync data-loss risk where notes opened from local fallback
storage could overwrite same-ID cloud notes after a delayed cloud folder
became available.

### Fixed

- **Note saves remain bound to their load source.** Note loads now carry the
  resolved storage source through the frontend and back into Rust saves.
  Notes loaded from local fallback continue writing only to local storage,
  even if the configured cloud folder appears before the next autosave.
- **Recovered cloud storage is reloaded before writes resume.** HwanNote
  monitors cloud availability, pauses note writes during a source transition,
  waits for active saves to settle, and reloads the authoritative cloud
  library before enabling saves again.
- **Local/cloud conflicts are preserved without overwrites.** When a local
  fallback note differs from the recovered same-ID cloud note, the cloud note
  stays authoritative and the local content opens as a separate unsaved
  recovery tab for review.
- **Mid-session disconnects use the same recovery guard.** If a cloud library
  disappears after it was loaded, writes stay suspended until the folder
  returns and the reload/merge step completes.

## [0.9.3] - 2026-08-11

Fixes a data-loss risk where an older autosave completion could incorrectly
mark newer in-memory edits as saved.

### Fixed

- **Autosave completion is revision-safe.** Each tab now advances its own
  revision whenever persisted content changes. A completed write clears the
  dirty state only when it saved the tab's current revision, so edits made
  during an in-flight save remain protected by autosave retries and close
  warnings.
- **Saved snapshots match disk contents.** Save completion records the exact
  request-time snapshot that was written instead of rebuilding it from newer
  live editor state.
- **Same-tab writes are serialized.** Autosave, manual save, close-triggered
  save, and pin updates share a per-tab queue so an older write cannot finish
  after and overwrite a newer one.
- **Pending autosaves are tracked per tab.** Switching between notes no longer
  displaces another tab's queued retry.

## [0.9.1] - 2026-05-01

Fixes a cloud-sync data-loss risk where `calendar.json` could be overwritten
with an empty fallback calendar if HwanNote started before Google Drive or
another configured cloud folder was available.

### Fixed

- **Cloud calendars are protected during delayed Drive startup.** Calendar
  loads now remember whether data came from local storage, cloud storage, or a
  local fallback used while the cloud folder was missing. Fallback-loaded
  calendar data is saved back to local storage instead of being written into
  the cloud folder after Drive appears.
- **Storage changes flush calendar edits first.** Changing the cloud provider,
  switching between local and cloud libraries, or changing the local library
  directory now saves pending calendar edits before the storage target changes
  and reloads calendar data from the new source afterward.
- **Existing cloud `calendar.json` files are not overwritten during migration.**
  When local notes are copied into a cloud library, the calendar file is copied
  only if the destination does not already have one. The copy uses exclusive
  file creation so a concurrently downloaded cloud calendar still wins safely.
- **Failed calendar saves block destructive transitions.** If the app cannot
  flush calendar data before a storage change or window close, it keeps the
  current session open and shows an error instead of silently dropping edits.

## [0.9.0] - 2026-05-01

Reworks the title bar so the tab strip, calendar tab, and window controls all
stay readable when many notes are open or the window is narrow, and fixes a
chain of layout bugs that caused the calendar view, toolbar, status bar, and
sidebar to break when tabs grew long.

### New Features

- **Pinned calendar tab.** The calendar view tab is now anchored to the right
  edge of the title bar, immediately to the left of the OS window controls.
  It no longer scrolls off-screen when many note tabs are open.
- **Always-visible "+" button.** The new-tab "+" button stays attached to the
  right of the last note tab and remains visible at all tab counts. When the
  strip is at full capacity the button auto-disables (greyed out, with a
  "Tab strip is full" tooltip) instead of pushing tabs into a clipped state.
- **Adaptive tab strip.** Note tabs now share the available width; as more
  tabs open, every tab shrinks uniformly down to a 64 px floor that always
  keeps the close ✕ button reachable.

### Fixed

- **Title bar no longer pushes the layout off-screen.** The title bar grid
  used `1fr` for the tab strip column, which was internally `minmax(auto, 1fr)`
  and grew with content. Switching to `minmax(0, 1fr)` keeps the bar inside
  the viewport so the document never gets a horizontal scrollbar when many
  tabs are open.
- **Calendar view fully renders again.** With the title bar contained, the
  calendar's month grid and todo sidebar both fit in the workspace at all
  window widths. The calendar sidebar can now shrink with the workspace
  instead of starving the month grid at narrow viewports.
- **Status bar and toolbar respond to narrow windows.** The same
  `minmax(0, 1fr)` fix is applied to the status bar grid (including the
  `(max-width: 980px)` override). The toolbar title input is now flexible
  via `flex: 1 1 180px` (and `flex: 1 1 120px` under the
  `(max-width: 1080px)` override) so it shrinks instead of pushing other
  buttons off the row.
- **Tab title clipping is more legible.** Crowded tabs use `text-overflow:
  clip` instead of `ellipsis`, so leading characters of every title remain
  visible even when each tab is narrow — the previous behavior turned every
  tab into a uniform "…" and made tabs indistinguishable.
- **App shell is fenced against horizontal overflow.** `.app-shell` and
  `.workspace` now carry `min-width: 0` and `overflow: hidden` so any future
  child overflow stays inside its container instead of leaking to the
  document.

## [0.8.1] - 2026-04-23

Fixes the note-list right-click delete flow so deletion only completes after
the user confirms and the backend can safely move the note file to trash.

### Fixed

- **Delete confirmation now gates destructive work.** Right-clicking a note and
  choosing Delete now delegates to the app-level delete handler, which asks for
  confirmation before resolving unsaved changes or calling the backend delete
  command.
- **Canceled or failed trash operations preserve notes.** If the OS trash step
  fails, is canceled, or cannot confirm the file state, HwanNote leaves the
  note in the sidebar and keeps the library index intact instead of silently
  dropping it.
- **Stale missing files still clean up safely.** If the index points at a file
  that is already gone before deletion starts, HwanNote can remove only that
  stale index entry.
- **Autosave/delete races are guarded.** Backend delete now resolves, trashes,
  and updates the index inside the file-manager delete transaction, with tests
  covering failed trash, missing files, same-path recreation, and concurrent
  path changes.

## [0.8.0] — 2026-04-23

Introduces a three-kind classification for calendar items — **Task**, **Event**,
and **Deadline** — so time-anchored items (exams, birthdays, report due dates)
render distinctly from actionable to-dos. Events and deadlines are date-pinned,
non-completable, and excluded from overdue/done flows; tasks keep their existing
behavior unchanged.

### New Features

- **Kind selector on the day add-row.** A segmented control (할 일 / 일정 / 마감)
  sits beside the add-input on the day view. The selected kind persists across
  submissions so users can quickly add multiple events in a row when planning.
  The control is keyboard accessible with ARIA radio semantics
  (`role="radiogroup"` + `role="radio"` + `aria-checked`).
- **Event badge.** Items created with kind `event` render a blue calendar-icon
  badge in place of the checkbox. Events are non-completable and never show
  due-date, span, or overdue chips — they're informational markers on a day.
- **Deadline badge.** Items created with kind `deadline` render an amber flag-icon
  badge. Like events, they are single-day markers with no completion state, but
  use a distinct color to signal attention without escalating to red.
- **Dedicated sections in the All-tasks view.** The sidebar's All view now renders
  Events and Deadlines sections above the existing task groups, sorted
  chronologically by source date (nearest first). Section headers use the kind's
  accent color.
- **Kind-colored day-cell dots.** The month grid's indicator dots now distinguish
  four buckets (deadline > event > open task > done task) sharing the same
  3-dot budget. Deadlines render leftmost, then events, then open tasks, then
  done tasks. The cell always reserves at least one slot for open tasks when
  both open and done exist, so completion activity never hides unfinished work.
- **i18n.** Six new keys (`calendar.kindLabel`, `calendar.kindTask`,
  `calendar.kindEvent`, `calendar.kindDeadline`, `calendar.groupEvents`,
  `calendar.groupDeadlines`) shipped in both Korean and English.

### Under the hood

- **CalendarData schema bumped to v4.** The optional `kind?: TodoKind` field is
  the only structural addition; existing v1/v2/v3 data migrates transparently.
  Tasks omit the field in JSON (only events and deadlines serialize `kind`) so
  existing files don't churn on first save.
- **Data-boundary enforcement.** `normalizeTodoItem` forces `done: false`,
  `dueDateKey: null`, `completedAt: null`, and `showSpan: undefined` on any
  loaded event/deadline — hand-edited JSON that violates the invariant is
  silently cleaned rather than crashing.
- **Inbox invariant.** The inbox can only hold tasks. `normalizeInboxArray`
  strips any `kind` value from loaded inbox items, guarding against hand-edited
  JSON that would otherwise produce a row unreachable from any UI surface.
- **Store-level guards.** `toggleTodo`, `setTodoDueDate`, `clearTodoDueDate`,
  and `setTodoShowSpan` no-op on non-task kinds; `updateTodo`'s `done` branch
  is gated to tasks only.
- **Span-bar exclusion.** Week span bars skip event and deadline items even
  though the data-layer invariant already prevents them from having a due date.
- **Theme tokens.** Four new CSS variables (`--kind-event`, `--kind-event-bg`,
  `--kind-deadline`, `--kind-deadline-bg`) are defined in both `lightTheme` and
  `darkTheme` plus the `:root` initial-paint fallback.

### Upgrading

- No manual steps. First launch after install migrates calendar data in place.
- The auto-updater will detect v0.8.0 and prompt to install on next run.

## [0.7.0] — 2026-04-18

Adds horizontal "span bars" to the month grid so multi-day tasks (like an
exam window or a project stretch) show up at a glance, with per-task
opt-out, color rotation, hover highlighting across weeks, and click-to-open.

### New Features

- **Task span bars in the month grid.** Any todo with both a placement
  date and a due date now renders as a thin horizontal bar that spans
  every day between the two, rounding off where the span starts/ends
  within the visible week. A task that crosses a week boundary renders
  as two bars with square corners on the inside edges so the continuation
  reads visually. Same-day tasks and dateless inbox items are not spanned.
- **Per-task show/hide toggle.** Each dated todo with a due date gets a
  new "Span" chip (`calendar.spanLabel`) in its metadata row. Clicking
  the chip flips the bar on or off just for that todo. Bars are on by
  default; the chip exists for hiding multi-month tasks that would
  otherwise clutter the grid.
- **Per-task color rotation.** Bars pick one of six pastel colors via a
  deterministic hash of the todo id, so distinct tasks stay visually
  distinguishable even when stacked in the same week.
- **Hover highlighting with cross-week sync.** Hovering any bar lifts it
  (subtle scale + shadow + near-full color) and simultaneously
  highlights every other bar belonging to the same todo — handy for
  tasks that cross multiple weeks.
- **Click to open the source day.** Clicking (or pressing Enter/Space on)
  a bar switches the sidebar to "day" view for the task's registration
  date. Keyboard users get a focus ring (`:focus-visible`).
- **Muted completed bars.** When a spanned task is checked off, its bar
  shrinks to a thin grayscale stripe so finished work fades into the
  background. Hovering the stripe restores nearly the original color so
  retrospection is still possible.

### Under the hood

- New `showSpan?: boolean` field on `TodoItem` (undefined / true = show,
  false = hide). Absent by default, so existing `calendar.json` files
  load unchanged — no migration required.
- New pure helper `src/lib/calendarSpans.ts` packs week-local bars into
  vertical lanes via a greedy interval-sweep, keeping layout
  deterministic and the renderer dumb.
- `.week-row` grows a CSS custom property `--span-lanes` that reserves
  exactly as much top padding as needed; weeks without spans are
  pixel-identical to v0.6.0.

### Upgrading

- No manual steps. Existing data loads as-is; bars show up on first
  launch for any todo that already has a source date and due date.
- To hide a long-running task's bar, open its source day, find the
  todo, and click the **Span** chip once.

## [0.6.0] — 2026-04-17

Adds an Inbox for dateless todos, weekend-aware styling in the month grid, and
a calendar grid that now always starts on Sunday regardless of the week-start
preference.

### New Features

- **Inbox / undated todos.** The "All" sidebar panel now has an Inbox section
  for todos that don't yet have a date. Create, edit, check off, set a due
  date, and delete inbox items just like dated todos. Inbox state is persisted
  via a new CalendarData v3 schema; existing v1 / v2 data migrates
  transparently on first load.
- **Weekend highlighting in the month grid.** Saturday and Sunday cells now
  use distinct colors (blue and red respectively) so you can pick out weekends
  at a glance. Styling respects light and dark themes; the "today" indicator
  still takes precedence over weekend coloring on the current day.
- **Calendar grid always starts on Sunday.** The month grid's leftmost column
  is always Sunday, matching standard paper calendars. The "Week starts on"
  preference still exists but now only affects the "this week" sidebar
  filter — not the grid layout. The setting is renamed accordingly:
  - English: **"Weekly filter starts on"**
  - Korean: **"주간 필터 시작 요일"**
- **Day-number contrast refinements.** Weekend day numbers (and the "today"
  pill) render with tuned contrast in both themes for better readability.

### Under the hood

- CalendarData schema bumped to v3; older data (v1, v2) auto-migrates with no
  user action required.
- `src-tauri/Cargo.toml` and `Cargo.lock` versions were out of sync with
  `package.json` (0.4.3 vs 0.5.0); all four version sources are now aligned
  at 0.6.0 going forward.

### Upgrading

- No manual steps. First launch after install migrates calendar data in place.
- The auto-updater will detect v0.6.0 and prompt to install on next run.

## [0.5.0] and earlier

No consolidated changelog. See commit history and the
[GitHub Releases page](https://github.com/hwankr/hwanNote/releases) for prior
versions.
