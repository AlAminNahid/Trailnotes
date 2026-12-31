---
title: Server and Client Components
reviewed: 2026-12-30
reviewEveryMonths: 6
---

This is the heart of Next.js. If you understand this note, everything else is easy. If you do not, everything seems like magic. So take your time.

## Think of a restaurant: kitchen and table

- **In the kitchen**, there are knives, fire and the secret recipe. The guest never goes in there. What leaves the kitchen is a **finished plate**.
- **At the table**, the guest can do something: add salt, cut, press a button for the waiter.

A **Server Component** works in the kitchen. A **Client Component** works at the table.

## Who can do what?

| | Server Component | Client Component |
| --- | --- | --- |
| How do I get one? | It is the normal case | `"use client"` in the first line |
| `await` for data | **Yes** | No |
| Database, secrets, files | **Yes** | **Never** |
| `useState`, `useEffect` | No | **Yes** |
| `onClick`, `onChange` | No | **Yes** |
| `localStorage`, `window` | No | **Yes** (in events and effects) |
| Sends JavaScript to the browser | No | Yes |

A simple rule: **start on the server. Go to the client only if you need a click, a state or the browser.**

## An example: a like button

The drink comes from the server, and the button must react. So we need both:

```tsx
// components/LikeButton.tsx
"use client";

import { useState } from "react";

export default function LikeButton({ startLikes }: { startLikes: number }) {
  const [likes, setLikes] = useState(startLikes);
  return <button onClick={() => setLikes(likes + 1)}>♥ {likes}</button>;
}
```

```tsx
// app/page.tsx
import LikeButton from "@/components/LikeButton";
import { drinks } from "@/lib/drinks";

export default function HomePage() {
  const drink = drinks[0];

  return (
    <article>
      <h1>{drink.name}</h1>
      <p>{drink.description}</p>
      <LikeButton startLikes={12} />
    </article>
  );
}
```

`HomePage` stays on the server. Only the small button is sent to the browser as JavaScript.

If you forget `"use client"`, Next.js tells you clearly: "You're importing a module that depends on `useState` into a React Server Component module." Then you know what to do.

## "use client" is a door, and not a label

This surprises many people. `"use client"` means: "**From here on**, everything belongs to the table." Everything that this file **imports** goes along to the browser.

So:

- You need it only at the **entrance**. The components that a Client Component imports do not need their own line.
- Put the door as **far down** as possible. If you write it into the layout, your whole app goes to the browser.

```text
layout          (server)
  page          (server)
    DrinkInfo   (server)
    LikeButton  "use client"  <-- the door is here
      Icon      (goes along automatically)
```

## Does a Client Component also run on the server?

Yes, and this confuses everybody at first. At the **first visit**, the server also draws the Client Components once, so that the HTML is complete. Then React takes over in the browser and makes them alive. This is called **hydration**.

So a Client Component runs in **both** places. This has a consequence: `window` and `localStorage` do not exist on the server. Do not use them directly in the component, but only in an event or in an effect.

And both pictures must be **the same**. If the server writes "10:00" and the browser "10:01", React complains: "Hydration failed". Typical reasons are the time, random numbers, and `localStorage`.

## What may I pass from the server to the client?

Props travel through the network. So they must be something that can be **packed**:

- **Good:** text, numbers, lists, objects, dates, JSX
- **Not possible:** normal functions, classes

And be careful: **everything that you pass on can be read in the browser.**

```tsx
// Dangerous: the whole user, with everything in it
<Profile user={user} />

// Good: only what is needed
<Profile name={user.name} />
```

If `user` contains a password hash or a phone number, everybody can find it in the source code. Pass on only what you really want to show.

## A Server Component inside a Client Component

You have a box that opens and closes (client), and the content should come from the server. You must **not import** the Server Component in the Client Component. But you can pass it as `children`:

```tsx
// components/Expandable.tsx
"use client";

import { useState } from "react";

export default function Expandable({ title, children }: { title: string; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section>
      <button aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>{title}</button>
      {isOpen && children}
    </section>
  );
}
```

```tsx
// app/info/page.tsx
import Expandable from "@/components/Expandable";
import { drinks } from "@/lib/drinks";

function DrinkList() {
  return (
    <ul>
      {drinks.map((drink) => (
        <li key={drink.id}>{drink.name}</li>
      ))}
    </ul>
  );
}

export default function InfoPage() {
  return (
    <Expandable title="Show all drinks">
      <DrinkList />
    </Expandable>
  );
}
```

The kitchen cooks the plate (`DrinkList`), and the table only decides **when** it is uncovered. `Expandable` does not know what is on it.

For the same reason, you may put a `Provider` (for context, Redux and so on) around `{children}` in the layout. The pages inside stay Server Components.

## Protecting secret files

You have a file with database code. It must **never** get into the browser by mistake. Write this in the first line:

```ts
// lib/secret-recipe.ts
import "server-only";

export function getRecipe(): string {
  return "Two spoons of cinnamon";
}
```

If somebody imports it in a Client Component, the app does not build at all. This is a very good habit.

## Common mistakes

- **`"use client"` in every file.** Then you have built a normal React app.
- **`async` in a Client Component.** This is not possible. Load the data on the server and pass it on.
- **`window` directly in the component.** On the server, it does not exist.
- **Passing on whole objects** from the database.

## Check yourself

1. Which component do you get if you write nothing?
2. You need `useState`. What do you have to do?
3. Why should `"use client"` be as far down as possible?
4. How can a Client Component contain a Server Component?

## Answers

1. A Server Component.
2. Write `"use client"` in the first line of the file.
3. Everything that is imported below it is sent to the browser. The less, the quicker.
4. Pass it as `children` or as another prop, and do not import it.
