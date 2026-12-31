---
title: Showing something while people wait
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Some data is slow. Should the whole page wait for the slowest part? No. Show at once what is already there, and add the rest later. This is called **streaming**.

## Think of a restaurant that serves the drinks first

In a good restaurant, you get your drinks at once, then the bread, and later the main course. Nobody says: "You get nothing until everything is ready." Your page should do the same.

## `Suspense`: an island that comes later

```tsx
// app/page.tsx
import { Suspense } from "react";

async function wait(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function Weather() {
  await wait(1000);
  return <p>Sunny, 21 degrees</p>;
}

async function Reviews() {
  await wait(3000);
  return <p>"The best latte in town."</p>;
}

export default function HomePage() {
  return (
    <>
      <h1>Bean &amp; Cup</h1>
      <p>Station Road 1</p>

      <Suspense fallback={<p>Loading the weather…</p>}>
        <Weather />
      </Suspense>

      <Suspense fallback={<p>Loading the reviews…</p>}>
        <Reviews />
      </Suspense>
    </>
  );
}
```

This is what the visitor sees:

| Time | On the page |
| --- | --- |
| At once | Heading, address, and two times "Loading…" |
| After 1 second | The weather appears |
| After 3 seconds | The reviews appear |

Without `Suspense`, there would be nothing at all for three seconds.

The part that is there at once is called the **static shell**. Next.js prepares it in advance. Only the islands are filled in later.

## Next.js reminds you

What if you forget the `Suspense`? Then the whole page would have to wait. Next.js notices this and shows you an error while you develop, and also at `npm run build`. It says which line it is and what you can do:

1. **Put a `Suspense` around it:** "it may come later".
2. **Remember the result** with `'use cache'`: "it does not have to be fresh". This is the next note.

At first, this message is annoying. But it stops you from building slow pages without noticing.

## `loading.tsx`: for a whole page

If the whole content of a page is slow, you do not have to write `Suspense` yourself. Put a file `loading.tsx` next to the page:

```tsx
// app/orders/loading.tsx
export default function Loading() {
  return (
    <div className="animate-pulse" role="status" aria-label="Loading">
      <div className="h-8 w-48 rounded bg-gray-200" />
      <div className="mt-4 h-4 w-full rounded bg-gray-200" />
      <div className="mt-2 h-4 w-2/3 rounded bg-gray-200" />
    </div>
  );
}
```

```tsx
// app/orders/page.tsx
export default async function OrdersPage() {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return <h1>184 orders today</h1>;
}
```

Next.js puts the page into a `Suspense` by itself, with your `Loading` as the replacement. If somebody clicks on the link to `/orders`, they see the grey boxes **immediately**. So they know that their click has worked.

## `loading.tsx` or `Suspense`?

| | `loading.tsx` | `Suspense` |
| --- | --- | --- |
| For | The whole page | One part |
| Heading visible at once? | No | Yes |
| Effort | A single file | A few more lines |

Often `Suspense` is better, because people see something useful at once. `loading.tsx` is a good start.

## Good replacements

- **As big as the real content.** Otherwise everything jumps when the data comes. Give the boxes the same height.
- **Grey boxes (a skeleton)** are better than a turning wheel. They show what will come.
- **Not too many islands.** If ten things pop up one after another, it looks restless. Put together what belongs together.
- **For screen readers,** `role="status"` with a text.

## Does Google see it?

Yes. For search engines, Next.js waits until everything is ready and sends the complete page.

## Common mistakes

- **`await` in the page itself, above everything.** Then the whole page waits. Move it into a component of its own, and put `Suspense` around it.
- **`Suspense` inside the slow component.** It must stand **outside**, around it.
- **A tiny "Loading…" for a big table.** The page jumps.

## Check yourself

1. What does "streaming" mean?
2. Where does `Suspense` belong: inside or around the slow component?
3. What does the file `loading.tsx` do?
4. Why are grey boxes better than an empty area?

## Answers

1. The server sends the page in pieces: first what is ready, and later the slow parts.
2. Around it.
3. It shows a replacement for the whole page until the page is ready.
4. People see that something is coming, and the page does not jump, because the space is already kept free.
