---
title: 'Project: book catalogue'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You have already built a book search twice: in plain TypeScript and in React. Now comes the third version, this time **on the server**. You will be surprised how much code disappears.

## What it does

- `/`: a search field. The word is in the address, so you can share the result.
- Up to 12 books from [Open Library](https://openlibrary.org), with covers.
- `/books/OL123W`: a page with details for each book.
- Everything is remembered for a day, so a second search for the same word is there at once.
- "Searching…", "Nothing found" and an error page.

## What you practise

Loading on the server, `"use cache"`, `Suspense`, `searchParams`, a dynamic page, `error.tsx`, `notFound`, and pictures from another website.

## Plan first

For each piece, ask: fixed, remembered or fresh?

| Piece | Kind |
| --- | --- |
| Heading and search field | Fixed |
| Search results | They depend on the address, but the answer for each word is **remembered** |
| Details of a book | **Remembered** |

And do you need `"use client"` anywhere? Only for `error.tsx`, because of its button.

## Build it step by step

1. Write `lib/books.ts` with the check of the data. You can take most of it from the last project.
2. Build the start page with `Form` and `Results`.
3. Allow the covers in `next.config.ts`.
4. Build the page for a book.
5. Add `error.tsx` and `not-found.tsx`.

## Hints

- The key of a book is `/works/OL20019347W`. For the address, use only the last part.
- Cover: `https://covers.openlibrary.org/b/id/NUMBER-M.jpg`. The number is in `cover_i`. Not every book has one.
- The description of a book is sometimes a text, sometimes an object with `value`, and sometimes it is missing. Real data is like that.

## One solution

`next.config.ts`:

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "covers.openlibrary.org" }],
  },
};

export default nextConfig;
```

`lib/books.ts`:

```ts
// lib/books.ts
import "server-only";
import { cacheLife } from "next/cache";

export type Book = {
  id: string;
  title: string;
  authors: string;
  year: number | null;
  coverId: number | null;
};

export type BookDetails = { title: string; description: string };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toBook(value: unknown): Book | null {
  if (!isObject(value) || typeof value.key !== "string" || typeof value.title !== "string") return null;
  return {
    id: value.key.replace("/works/", ""),
    title: value.title,
    authors: Array.isArray(value.author_name) ? value.author_name.join(", ") : "Unknown author",
    year: typeof value.first_publish_year === "number" ? value.first_publish_year : null,
    coverId: typeof value.cover_i === "number" ? value.cover_i : null,
  };
}

export async function searchBooks(word: string): Promise<Book[]> {
  "use cache";
  cacheLife("days");

  const params = new URLSearchParams({
    q: word,
    limit: "12",
    fields: "key,title,author_name,first_publish_year,cover_i",
  });
  const response = await fetch(`https://openlibrary.org/search.json?${params}`);
  if (!response.ok) throw new Error(`Open Library answered with ${response.status}`);

  const data: unknown = await response.json();
  if (!isObject(data) || !Array.isArray(data.docs)) throw new Error("Open Library sent something unexpected");
  return data.docs.map(toBook).filter((book) => book !== null);
}

export async function getBook(id: string): Promise<BookDetails | null> {
  "use cache";
  cacheLife("days");

  if (!/^OL\d+W$/.test(id)) return null;

  const response = await fetch(`https://openlibrary.org/works/${id}.json`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Open Library answered with ${response.status}`);

  const data: unknown = await response.json();
  if (!isObject(data) || typeof data.title !== "string") return null;

  const { description } = data;
  const text = isObject(description) ? description.value : description;
  return { title: data.title, description: typeof text === "string" ? text : "There is no description for this book." };
}
```

`app/layout.tsx`:

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Book catalogue", template: "%s | Book catalogue" },
  description: "Search millions of books",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <header className="border-b border-gray-200 bg-white px-4 py-4">
          <Link href="/" className="mx-auto block max-w-4xl text-xl font-bold">
            Book catalogue
          </Link>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
```

`components/BookCard.tsx`:

```tsx
// components/BookCard.tsx
import Image from "next/image";
import Link from "next/link";
import type { Book } from "@/lib/books";

export default function BookCard({ book }: { book: Book }) {
  return (
    <li className="flex gap-4 rounded-2xl border border-gray-200 bg-white p-4">
      <div className="relative h-32 w-20 shrink-0 overflow-hidden rounded bg-gray-200">
        {book.coverId !== null && (
          <Image
            src={`https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
          />
        )}
      </div>
      <div className="min-w-0">
        <h2 className="font-semibold wrap-break-word">
          <Link href={`/books/${book.id}`} className="hover:underline">
            {book.title}
          </Link>
        </h2>
        <p className="text-gray-600 wrap-break-word">{book.authors}</p>
        <p className="text-gray-600">{book.year ?? "Year unknown"}</p>
      </div>
    </li>
  );
}
```

`app/page.tsx`:

```tsx
// app/page.tsx
import Form from "next/form";
import { Suspense } from "react";
import BookCard from "@/components/BookCard";
import { searchBooks } from "@/lib/books";

type SearchParams = PageProps<"/">["searchParams"];

async function readWord(searchParams: SearchParams): Promise<string> {
  const { q } = await searchParams;
  return (Array.isArray(q) ? q[0] : (q ?? "")).trim();
}

async function SearchField({ searchParams }: { searchParams: SearchParams }) {
  const word = await readWord(searchParams);
  return (
    <input
      key={word}
      id="q"
      name="q"
      type="search"
      defaultValue={word}
      minLength={3}
      required
      className="min-w-0 flex-1 rounded-lg border border-gray-500 bg-white px-3 py-2"
    />
  );
}

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const word = await readWord(searchParams);
  if (word.length < 3) return <p>Type at least three letters.</p>;

  const books = await searchBooks(word.toLowerCase());
  if (books.length === 0) return <p>Nothing found for “{word}”.</p>;

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </ul>
  );
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <h1 className="text-3xl font-bold">Which book are you looking for?</h1>

      <Form action="/" className="mt-6">
        <label htmlFor="q" className="font-medium">
          Title, author or topic
        </label>
        <div className="mt-1 flex gap-2">
          <Suspense fallback={<div className="h-10.5 flex-1 rounded-lg border border-gray-500 bg-white" />}>
            <SearchField searchParams={searchParams} />
          </Suspense>
          <button className="cursor-pointer rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white">Search</button>
        </div>
      </Form>

      <div className="mt-8" role="status">
        <Suspense fallback={<p>Searching…</p>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
```

`app/books/[id]/page.tsx`:

```tsx
// app/books/[id]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBook } from "@/lib/books";

type Params = PageProps<"/books/[id]">["params"];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const book = await getBook(id);
  return { title: book?.title ?? "Not found" };
}

async function Details({ params }: { params: Params }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book) notFound();

  return (
    <article>
      <h1 className="text-3xl font-bold">{book.title}</h1>
      <p className="mt-4 max-w-prose leading-relaxed whitespace-pre-line">{book.description}</p>
    </article>
  );
}

export default function BookPage({ params }: PageProps<"/books/[id]">) {
  return (
    <Suspense fallback={<p role="status">Loading the book…</p>}>
      <Details params={params} />
    </Suspense>
  );
}
```

`app/error.tsx`:

```tsx
// app/error.tsx
"use client";

import { useEffect } from "react";

export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <h1 className="text-2xl font-bold">The library does not answer</h1>
      <p className="mt-2">Please try again in a moment.</p>
      <button onClick={() => retry()} className="mt-4 cursor-pointer rounded-lg border border-gray-500 px-4 py-2">
        Try again
      </button>
    </div>
  );
}
```

`app/not-found.tsx`:

```tsx
// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="text-2xl font-bold">We do not have this book</h1>
      <Link href="/" className="mt-4 inline-block text-blue-700 underline">
        Back to the search
      </Link>
    </>
  );
}
```

## Compare the three versions

| | Plain TypeScript | React | Next.js |
| --- | --- | --- | --- |
| State for loading and errors | By hand | By hand | `Suspense` and `error.tsx` |
| Cancelling old requests | By hand | By hand | Not needed |
| Remembering answers | No | No | `"use cache"` |
| Sharing a result | No | No | The word is in the address |
| Works without JavaScript | No | No | Yes |
| Changes while you type | Yes | Yes | Only with the button |

The last line shows: not everything is better on the server. If you want results while typing, add `LiveSearch` from the last note.

## Look at it again

- **`/^OL\d+W$/`** checks the id before we send it to Open Library. It comes from the address, so it could be anything.
- **`toLowerCase()`**: "Coffee" and "coffee" then use the same pot in the cache.
- **`key={word}`** on the field: when the address changes, the field starts again with the new word.
- **`getBook` is called twice,** for the title and for the page. Because of `"use cache"`, it is still loaded only once.

## Check it

- [ ] Search for a word, and send the address to another browser. Do you see the same?
- [ ] Search for the same word twice (with `npm run build` and `npm run start`). Is the second time quicker?
- [ ] Open `/books/nonsense`. What do you see?
- [ ] Switch off the internet and search for a new word. Does your error page appear?
- [ ] Switch off JavaScript. Does the search still work?

## Make it better

1. Show the cover on the page of the book too.
2. Add "Next page" with `?page=2`.
3. Show the author with a link to all of their books.
