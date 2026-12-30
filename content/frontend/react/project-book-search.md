---
title: 'Project: book search in React'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You already built this app in plain TypeScript. Now you will build it again with React. In this way, you see best **what React does for you**. Look at your old code before you begin.

## What it does

- While somebody types, books from [Open Library](https://openlibrary.org) appear.
- The search waits until the person stops typing for a moment.
- It shows "Searching…", "Nothing found" and an error with a "Try again" button.
- Books can be marked with a star. The marked ones are still there after a reload.

## What you practise

Effects with cleaning up, your own hooks, controlled fields, checking foreign data, and splitting an app into files.

## Plan first

**The pieces:** `App`, `SearchField`, `BookList`, `BookLine`.

**The hooks:** `useDebounced` for the waiting, `useBooks` for the loading, and `useSavedIds` for the stars.

**The state:** the word, the last answer, and the marked ids. Everything else is calculated.

## Build it step by step

1. Copy the type, the check and the function `searchBooks` from your old project.
2. Write `useBooks(word)`. It gives back one of the states.
3. Show the results without any styling.
4. Add `useDebounced`.
5. Add the stars.
6. Make it beautiful.

## Hints

- `useBooks` should give back **one** object with a `status`, just like in the old project.
- For "Try again", you need something that starts the effect again. A number that goes up is enough.
- A type for the stars: a list of keys, `string[]`.

## One solution

`src/books.ts`:

```ts
// src/books.ts
export type Book = {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
};

function isBook(value: unknown): value is Book {
  if (typeof value !== "object" || value === null) return false;
  if (!("key" in value) || typeof value.key !== "string") return false;
  if (!("title" in value) || typeof value.title !== "string") return false;
  if ("author_name" in value && !Array.isArray(value.author_name)) return false;
  if ("first_publish_year" in value && typeof value.first_publish_year !== "number") return false;
  return true;
}

export async function searchBooks(word: string, signal: AbortSignal): Promise<Book[]> {
  const params = new URLSearchParams({
    q: word,
    limit: "10",
    fields: "key,title,author_name,first_publish_year",
  });

  const response = await fetch(`https://openlibrary.org/search.json?${params}`, { signal });
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);

  const data: unknown = await response.json();
  if (typeof data !== "object" || data === null || !("docs" in data) || !Array.isArray(data.docs)) {
    throw new Error("The server sent something unexpected");
  }
  return data.docs.filter(isBook);
}
```

`src/hooks.ts`:

```ts
// src/hooks.ts
import { useEffect, useState } from "react";
import { searchBooks, type Book } from "./books.ts";

export function useDebounced<T>(value: T, milliseconds: number): T {
  const [late, setLate] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setLate(value), milliseconds);
    return () => clearTimeout(id);
  }, [value, milliseconds]);

  return late;
}

export type Search =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; books: Book[] };

type Answer = { question: string; books: Book[] | null };

export function useBooks(word: string) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [attempt, setAttempt] = useState(1);

  const isTooShort = word.length < 3;
  const question = `${attempt}:${word}`;

  useEffect(() => {
    if (isTooShort) return;
    const controller = new AbortController();

    searchBooks(word, controller.signal)
      .then((books) => setAnswer({ question, books }))
      .catch(() => {
        if (!controller.signal.aborted) setAnswer({ question, books: null });
      });

    return () => controller.abort();
  }, [word, question, isTooShort]);

  let search: Search;
  if (isTooShort) search = { status: "idle" };
  else if (answer?.question !== question) search = { status: "loading" };
  else if (answer.books === null) search = { status: "error" };
  else search = { status: "done", books: answer.books };

  return { search, tryAgain: () => setAttempt(attempt + 1) };
}

function readIds(name: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(name) ?? "[]");
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function useSavedIds(name: string) {
  const [ids, setIds] = useState(() => readIds(name));

  useEffect(() => {
    localStorage.setItem(name, JSON.stringify(ids));
  }, [name, ids]);

  function toggle(id: string) {
    setIds(ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]);
  }

  return [ids, toggle] as const;
}
```

`src/BookList.tsx`:

```tsx
// src/BookList.tsx
import type { Book } from "./books.ts";

type BookLineProps = {
  book: Book;
  isMarked: boolean;
  onToggle: () => void;
};

function BookLine({ book, isMarked, onToggle }: BookLineProps) {
  const author = book.author_name?.join(", ") ?? "Unknown author";

  return (
    <li className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4">
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold wrap-break-word">{book.title}</h2>
        <p className="text-gray-600 wrap-break-word">
          {author}, {book.first_publish_year ?? "year unknown"}
        </p>
      </div>
      <button
        className={`size-10 cursor-pointer rounded-full text-xl hover:bg-gray-100 ${isMarked ? "text-amber-700" : "text-gray-600"}`}
        onClick={onToggle}
        aria-pressed={isMarked}
        aria-label={`Mark ${book.title}`}
      >
        {isMarked ? "★" : "☆"}
      </button>
    </li>
  );
}

type BookListProps = {
  books: Book[];
  markedIds: readonly string[];
  onToggle: (id: string) => void;
};

export default function BookList({ books, markedIds, onToggle }: BookListProps) {
  return (
    <ul className="mt-4 grid gap-3">
      {books.map((book) => (
        <BookLine
          key={book.key}
          book={book}
          isMarked={markedIds.includes(book.key)}
          onToggle={() => onToggle(book.key)}
        />
      ))}
    </ul>
  );
}
```

`src/App.tsx`:

```tsx
// src/App.tsx
import { useState } from "react";
import BookList from "./BookList.tsx";
import { useBooks, useDebounced, useSavedIds, type Search } from "./hooks.ts";

function describe(search: Search): string {
  switch (search.status) {
    case "idle":
      return "Type at least three letters.";
    case "loading":
      return "Searching…";
    case "error":
      return "That did not work.";
    case "done":
      return search.books.length === 0 ? "Nothing found." : `${search.books.length} books`;
  }
}

export default function App() {
  const [text, setText] = useState("");
  const [markedIds, toggleMarked] = useSavedIds("marked-books");

  const word = useDebounced(text.trim(), 400);
  const { search, tryAgain } = useBooks(word);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 text-gray-900">
      <h1 className="text-3xl font-bold">Book search</h1>

      <label className="mt-6 block font-medium" htmlFor="word">
        Title, author or topic
      </label>
      <input
        className="mt-1 w-full rounded-lg border border-gray-500 bg-white px-3 py-2"
        id="word"
        type="search"
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />

      <p className="mt-4" role="status">
        {describe(search)}
      </p>

      {search.status === "error" && (
        <button className="mt-2 cursor-pointer rounded-lg border border-gray-500 px-4 py-2" onClick={tryAgain}>
          Try again
        </button>
      )}
      {search.status === "done" && <BookList books={search.books} markedIds={markedIds} onToggle={toggleMarked} />}

      <p className="mt-8 text-sm text-gray-600">You have marked {markedIds.length} books.</p>
    </main>
  );
}
```

## Compare it with your old code

| In plain TypeScript | In React |
| --- | --- |
| `find("#status")` for each element | Not needed |
| `createElement`, `append`, `replaceChildren` | JSX |
| `draw()` after every change | React does it by itself |
| `clearTimeout` and `abort` in the event | In the cleaning function of an effect |
| After drawing, the focus was lost | It stays, because React changes only what is different |
| `isBook`, `searchBooks` | **Exactly the same** |

The last line is important: everything that has nothing to do with the page could stay. Good code does not depend on React.

## Look at it again

- **`App` tells a story.** You read `useDebounced`, `useBooks`, `useSavedIds`, and you understand what happens without seeing the technique.
- **`question` contains the number of the attempt.** After "Try again", the question is a new one, so the effect starts again, and the page shows "Searching…".
- **`aria-pressed`** tells a screen reader whether the star is on.

## Check it

- [ ] Type "coffee" quickly. Is there only one request in the Network tab?
- [ ] Mark a book and reload the page. Search again. Is the star still there?
- [ ] Switch on "Offline" in the Network tab. Do you see the error? Does "Try again" work when you are online again?
- [ ] Clear the field while it is searching. Does an old result appear?

## Make it better

1. Add a page with all marked books. What do you have to save so that you can show their titles?
2. Add "More results".
3. Rewrite `useBooks` with TanStack Query. How many lines are left?
