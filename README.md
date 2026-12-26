# Trailnotes

Know exactly what to study next.

Trailnotes is a developer learning site that puts two things in one place:

- **Roadmaps.** Every topic and subtopic you need to learn, in the right order, with practice problems linked to LeetCode.
- **Notes.** A short, easy-to-read note for each topic that explains the concept in plain words, with a small example. Programming Fundamentals examples use C++, and Backend Engineering uses Node.js.

You can tick topics off as you go and see your progress on every roadmap.

## Roadmaps

| Roadmap                        | Roadmap page | Notes             |
| ------------------------------ | ------------ | ----------------- |
| Programming Fundamentals       | Live         | Complete          |
| Data Structures and Algorithms | Live         | Theory done       |
| System Design                  | Live         | Basics done       |
| Frontend Engineering           | Live         | HTML and CSS done |
| Backend Engineering            | Live         | Fundamentals done |
| AI Engineering                 | Coming soon  | Planned           |
| Databases                      | Coming soon  | Planned           |

Each live roadmap lists its topics in collapsible groups. A topic that has a note shows a **Notes** link that opens the note page.

## Notes

Notes are plain Markdown files, one per topic, kept in `content/`:

```text
content/
└── <roadmap>/<group>/<topic>.md    # one note per topic
```

Every note starts with a small header:

```markdown
---
title: What is a programming problem?
reviewed: 2026-12-20
reviewEveryMonths: 12
---
```

- `reviewed` is the date the note was last checked for accuracy. It is shown on the note page as "Last reviewed".
- `reviewEveryMonths` is how often it should be rechecked. Stable topics use 12 months, fast-moving ones use 3 to 6.
- The folder names must match the ids used in `src/data`, so the roadmap can link to the note.

### Keeping notes up to date

Programming, data structures and system design principles change slowly. Tools and AI change fast, so those notes should explain the stable core idea and link out for the rest. To find notes that need a recheck:

```bash
npm run content:check            # list notes that are overdue or due soon
npm run content:check -- --strict   # exit with an error if any are overdue
```

## Tech stack

- [Next.js](https://nextjs.org) (App Router) with React and TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4 and the typography plugin for notes
- [shadcn/ui](https://ui.shadcn.com) (Radix base, neutral base colour)
- [next-themes](https://github.com/pacocoursey/next-themes) for light and dark mode
- [react-markdown](https://github.com/remarkjs/react-markdown) and [gray-matter](https://github.com/jonschlinkert/gray-matter) to render notes

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build           # production build
npm run start           # serve the production build
npm run lint            # run ESLint
npm run content:check   # check which notes are due for review
```

## Project structure

```text
content/                    # topic notes (Markdown) and the writing guide
scripts/                    # helper scripts, such as the review check
src/
├── app/
│   ├── layout.tsx          # root layout, app shell and theme provider
│   ├── page.tsx            # home page
│   ├── globals.css         # Tailwind and the purple theme variables
│   └── roadmaps/[slug]/    # roadmap pages, and notes at [group]/[topic]
├── components/
│   ├── ui/                 # shadcn/ui components (generated)
│   ├── layout/             # sidebar, top bar, theme toggle
│   ├── roadmap/            # topic groups, problem rows, progress, note button
│   └── home/               # hero, stats, roadmap cards
├── data/                   # roadmap topics and problems, one typed file each
├── hooks/                  # progress tracking, remembered open groups
├── lib/                    # helpers: notes loader, storage, cn()
└── types/                  # shared TypeScript types
```

## Theme

The theme is defined in `src/app/globals.css` with shadcn CSS variables.

- **Surfaces:** neutral. Light mode is a plain light grey with white cards. Dark mode is a soft charcoal grey.
- **Accent:** purple, used for primary buttons, checkmarks, progress bars, focus rings and charts.
- **Switching:** `next-themes` adds the `.dark` class, follows the system setting by default and remembers the choice.

## Progress tracking

There is no login. Your checked topics and problems are saved in the browser's local storage, on the device you are using. Clearing site data, or opening the site in another browser or on another device, starts from zero.

## Adding shadcn components

```bash
npx shadcn@latest add card checkbox
```

Components are added to `src/components/ui/`. After adding one, check that it imports `cn` from `@/lib/utils` and that its state styles match the Radix `data-state` attributes.
