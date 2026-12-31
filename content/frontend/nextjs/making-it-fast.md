---
title: Making it fast
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Next.js does a lot for you: finished HTML, small pictures, links that are prepared in advance. But you can still make it slow. This note shows you where the time goes and what helps.

## Think of luggage

Travelling is quick if you have only a small bag. With every "perhaps I need it", the bag gets heavier. On a website, the luggage is above all **JavaScript**. Everything that you pack, every visitor has to carry, even on an old phone.

## Measure first

1. **Build the finished version:** `npm run build` and `npm run start`. With `npm run dev`, everything is slow, and this says nothing.
2. Open the page in a private window and run **Lighthouse** in DevTools, for a phone.
3. Look at the three most important values:

| Value | The question behind it | Good |
| --- | --- | --- |
| **LCP** | When do I see the most important thing? | Under 2.5 seconds |
| **INP** | How quickly does it react when I tap something? | Under 0.2 seconds |
| **CLS** | Does the page jump? | Under 0.1 |

Together, they are called **Core Web Vitals**. Google uses them too.

## 1. Send less JavaScript

This is the most effective step.

- **Put `"use client"` as far down as possible.** Not the whole page, only the button.
- **Leave heavy work on the server.** If you use a big library to format text, do it in a Server Component. Then only the result goes to the browser, and not the library.
- **Load rare things later:**

```tsx
// components/MapButton.tsx
"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const BigMap = dynamic(() => import("./BigMap"), { loading: () => <p>Loading the map…</p> });

export default function MapButton() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>Show the map</button>
      {isOpen && <BigMap />}
    </>
  );
}
```

```tsx
// components/BigMap.tsx
"use client";

export default function BigMap() {
  return <p>Imagine a big map here</p>;
}
```

```tsx
// app/page.tsx
import MapButton from "@/components/MapButton";

export default function HomePage() {
  return <MapButton />;
}
```

The code of the map is loaded only when somebody wants to see it. You know this as `lazy` from React.

## 2. Show something at once

- Pages that are the same for everybody are **prepared in advance**. Look at the list after `npm run build`: `○` is best, and `◐` is good. If you see `ƒ` in front of a page, it is built completely anew for each visitor. Ask yourself why.
- **Put `Suspense` close to the slow part,** and not around the whole page. Then heading and menu are there at once.
- **Use `"use cache"`** for everything that does not have to be fresh.
- **Load data together** with `Promise.all`, and not one after another.

## 3. Pictures and fonts

- Always `<Image>`, with the right `sizes`.
- The big picture at the top gets `loading="eager"` and `fetchPriority="high"`. All others stay as they are.
- `next/font`, and only **one or two** fonts.

## 4. Foreign scripts

Statistics, chat windows, advertising: often these are the slowest part of a page. Load them with `<Script>`, so they do not block anything:

```tsx
import Script from "next/script";

export default function Statistics() {
  return <Script src="https://example.com/statistics.js" strategy="lazyOnload" />;
}
```

`lazyOnload` means: "Only when everything else is finished." And ask before each one: do we really need it?

## 5. The database

A page can have the best frontend, but if the question to the database takes two seconds, it is slow.

- Ask only for the columns and rows that you need (`LIMIT`).
- Create an **index** for the columns in your `WHERE`.
- Do not ask in a loop: 50 drinks and then one question for each of them are 51 questions. This mistake is so common that it has a name: **N+1**. Take one question for all.

## Who runs where?

A rule that solves many problems: **the server and the database should be close to each other.** If your server is in Frankfurt and your database in the USA, each question travels across the Atlantic. Choose the same region in both settings.

## A checklist before you go live

- [ ] Is `"use client"` only where it is needed?
- [ ] Do all pictures use `<Image>`?
- [ ] Do most pages have `○` or `◐` in the list?
- [ ] Does nothing jump while loading?
- [ ] Have you tested it on a real, cheap phone?

## Common mistakes

- **Measuring with `npm run dev`.**
- **Repairing without measuring.** Perhaps the picture is the problem, and not the code.
- **A Client Component for the whole page,** because one button is in it.
- **Everything into the cache,** even personal data. This is quick, but dangerous.

## Check yourself

1. Why must you not measure with `npm run dev`?
2. What is the most effective way to make a page quicker?
3. What does `dynamic(() => import(...))` do?
4. You load 100 orders and then ask for the guest of each order. What is this mistake called?

## Answers

1. The development version is much slower, because it checks a lot and builds pages only when they are opened.
2. Send less JavaScript, that is, leave as much as possible on the server.
3. It loads the code of a component only when it is needed.
4. N+1. Take one single question that loads the guests too.
