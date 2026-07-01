# Glass Calendar — Full App Review

_Reviewed at commit `6fb121c` (branch `claude/app-review-improvements-vh7oif`), 2026-07-01._

## 1. What the app is

Glass Calendar is a **hierarchical backlog calendar**: instead of forcing every event to
have a date and time up front, events live in backlogs at four levels of granularity —
**Year → Month → Week → Day** — and are progressively refined by dragging them down the
hierarchy until they land on a concrete day. The UI is a glass-morphism design (translucent
cards, backdrop blur, purple/blue gradient) with four zoom levels (Year/Month/Week/Day
views), a per-view backlog sidebar, and drag & drop between backlogs and calendar cells.

Current state: **Phase 1 prototype** — client-only React 18 + TypeScript + Vite app,
Zustand store, react-beautiful-dnd, Tailwind, date-fns. Phases 2–4 (Google/Outlook sync,
mobile, collaboration) are documented but not started.

## 2. Critical bugs

### 2.1 Dropping onto the sidebar in Day or Month view corrupts events (crash)
`CalendarView.handleDragEnd` routes drops by droppable-id prefix, but the sidebar ids
(`day-backlog`, `month-backlog`) are swallowed by the earlier `day-` / `month-` prefix
branches (`CalendarView.tsx:38` and `:43`):

- Day view sidebar → `dayString = 'backlog'` → `new Date('backlog')` = **Invalid Date** →
  `assignEventToDay(id, InvalidDate)`. `getEventsForDay` then calls
  `format(InvalidDate, …)`, which **throws and white-screens the app**.
- Month view sidebar → `new Date('backlog-01')` = Invalid Date → event gets an invalid
  `monthStart` and silently disappears from every view (swallowed by the try/catch in
  `getMonthBacklogEventsOnly`).

**Fix**: match exact ids first (`/^(year|month|week|day)-backlog$/`), then prefixed ids;
validate parsed dates before writing them to the store.

### 2.2 No persistence — all data is lost on refresh
`ARCHITECTURE.md` and `PHASE1_PROTOTYPE.md` both claim "Local data persistence ✅", but
`useCalendarStore.ts` never uses Zustand's `persist` middleware. Every reload wipes all
events. **Fix**: wrap the store in `persist(…, { name: 'glass-cal' })` with a custom
serializer that revives `Date` fields (otherwise the `format(event.createdAt, …)` calls
throw on rehydrated strings).

### 2.3 Drag & drop is broken in development (React 18 StrictMode + react-beautiful-dnd)
`main.tsx` renders inside `<React.StrictMode>`; react-beautiful-dnd is archived/unmaintained
and is known-broken under React 18 StrictMode (droppables fail to register in dev).
**Fix**: migrate to **@hello-pangea/dnd** (maintained drop-in fork, same API) or dnd-kit.

### 2.4 Timezone bug when dropping onto days
`new Date('2026-07-01')` parses as **UTC midnight**, so in any timezone west of UTC the
event is assigned to the *previous* local day (`CalendarView.tsx:41`, `:46`, `:51`).
**Fix**: use date-fns `parseISO` (parses date-only strings as local time) or
`parse(s, 'yyyy-MM-dd', new Date())`.

### 2.5 Day backlog is keyed by creation date, not by a chosen day
Week and month backlog items carry `weekStart` / `monthStart`, but day-level items have no
`dayStart` — they are filtered by `createdAt` (`useCalendarStore.ts:344`,
`CalendarView.tsx:130`). Consequences:

- A day-backlog item can only ever appear on the day it was created.
- Dragging an event into the day backlog while viewing any other day makes it vanish from
  the sidebar (its `createdAt` doesn't match the viewed day).

**Fix**: add a `dayStart` field, set it on create/move, mirror the week/month logic. The
same applies at the year level — there is no `yearStart`, so you cannot plan next year's
goals, and the Year sidebar shows *all* year items regardless of year.

## 3. Functional gaps (advertised but missing)

- **Events on calendar cells are not draggable.** Month/Week/Day views render events as
  plain `<div>`s, so once an event is scheduled it can never be moved or un-scheduled.
  Week-backlog chips in Month view and month chips in Year view are also drag-in-only.
- **No delete UI.** `deleteEvent` exists in the store but nothing calls it (docs claim
  "Delete events with confirmation").
- **The hierarchical inheritance feature isn't wired up.** `getMonthBacklogEvents`,
  `getWeekBacklogEvents`, `getDayBacklogEvents` (the cascade/inheritance getters — the
  core concept of the app) are dead code; the UI only uses the `…Only` variants. Either
  surface inherited items (e.g. dimmed in lower views) or remove the dead getters.
- **Moving an event to the week sidebar keeps its old `weekStart`** —
  `moveEventToBacklog` doesn't clear/set `weekStart`, so the event stays in the *old*
  week's backlog instead of the viewed week (`useCalendarStore.ts:100`).
- **Reordering within a backlog does nothing** — the drag index is ignored.
- `prompt()`-based create/edit is a placeholder; a small modal form (title, description,
  optional time) would enable the "timed" level that the type system already defines.

## 4. Code quality

- **Duplicated state**: `CalendarView.currentDate` in the view object is set once and goes
  stale; `selectedDate` is the real source of truth. Drop `currentDate` from the view type.
- **Date comparisons via `format()` strings** everywhere in store filters — replace with
  `isSameDay` / `isSameMonth` / `isSameYear` (clearer and faster).
- **`{ weekStartsOn: 1 }` is repeated in 10+ places** — extract a shared constant/helper.
- **Whole-store destructuring** (`useCalendarStore()`) re-renders every component on any
  change — fine now, but use selectors as the app grows.
- **Dead code**: `BacklogColumn.tsx`, `TestComponent.tsx`, `DragResult` and `Backlog`
  types, the three inheritance getters. Delete or wire up.
- **ID fallback** `Math.random().toString(36).substr(2, 9)` uses deprecated `substr` and
  is collision-prone; prefer a tiny uuid polyfill.
- Defensive `try/catch` + `console.error` blocks in store getters hide real bugs (they are
  what makes bug 2.1's month case silent) — validate at the boundaries instead.

## 5. Repo & tooling hygiene

- **`node_modules` (16,334 files) and `dist/index.html` are committed.** The `.gitignore`
  was added after the initial commit, so the files stayed tracked. Run
  `git rm -r --cached node_modules dist` and commit.
- **`npm run lint` fails** — there is no ESLint config file in the repo despite the
  script and plugins in `package.json`. Add `.eslintrc.cjs` (or flat config).
- **No tests.** The store logic (filters, moves, date math) is pure and ideal for unit
  tests — add Vitest + @testing-library/react.
- **Docs drift**: README is a stub; PHASE1/ARCHITECTURE claim persistence and delete
  which don't exist. Update docs to match reality.
- Accessibility: nav arrows/add buttons need `aria-label`s, day cells are click-only
  `<div>`s (no keyboard access), and `text-white/40` on glass is low-contrast.

## 6. Proposed improvement plan (ordered)

| # | Improvement | Effort | Impact |
|---|-------------|--------|--------|
| 1 | Fix drop-routing (2.1), TZ parsing (2.4), week-move (3) | S | Fixes crashes/data loss |
| 2 | Add `persist` middleware with Date revival (2.2) | S | Data survives refresh |
| 3 | Swap react-beautiful-dnd → @hello-pangea/dnd (2.3) | S | DnD works in dev |
| 4 | Add `dayStart`/`yearStart`; unify period anchoring (2.5) | M | Model consistency |
| 5 | Make calendar-cell events draggable; add delete button | M | Core UX loop complete |
| 6 | Replace `prompt()` with a modal event form | M | Real editing, timed events |
| 7 | Untrack node_modules/dist; add ESLint config; add Vitest + store tests | S–M | Hygiene, safety net |
| 8 | Surface hierarchical inheritance in lower views (dimmed inherited items) | M | Delivers the core concept |
| 9 | Store cleanup: selectors, `isSame*` helpers, week-start constant, dead code removal | S | Maintainability |
