# Glass Calendar

A glass-morphism calendar built around a **hierarchical backlog**: events live at
year, month, week, or day granularity — no date or time required — and are
progressively refined by dragging them down the hierarchy until they land on a
concrete day.

## Features

- **Hierarchical backlogs** — Year → Month → Week → Day, each zoom level has its own
  backlog anchored to the viewed period
- **Inheritance** — higher-level items cascade into lower views (a year goal shows,
  dimmed, in every month/week/day backlog of that year)
- **Drag & drop everywhere** — between backlogs, onto calendar days, and back off them
- **Event editing** — modal with title, description, and start/end times for
  scheduled events; delete with confirmation
- **Local persistence** — events survive reloads via localStorage
- Glass-morphism design with four zoom levels (Year / Month / Week / Day)

## Tech Stack

React 18 + TypeScript, Vite, Zustand (persisted), @hello-pangea/dnd, Tailwind CSS,
date-fns, lucide-react.

## Getting Started

```bash
npm install
npm run dev      # development server
npm run build    # type-check + production build
npm run lint     # ESLint
npm test         # Vitest unit tests
```

## Project Layout

- `src/store/useCalendarStore.ts` — persisted Zustand store (events, view, navigation)
- `src/lib/` — date-period helpers and pure event query functions (unit-tested)
- `src/components/` — calendar views, backlog sidebar, event modal/cards

See `ARCHITECTURE.md` for the full concept and roadmap, and `REVIEW.md` for the
app review that drove the current implementation.

## License

This project is open source and available under the [MIT License](LICENSE).
