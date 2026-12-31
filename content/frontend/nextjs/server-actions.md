---
title: 'Server Actions: changing something'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You can read data now. Next, visitors should be able to **write** something. Normally, you would need an API for this: an address, a `fetch`, JSON. In Next.js, a **function that runs on the server** is enough.

## Think of a service bell in a hotel

There is a button in your room with the text "Room service". You press it, and in the kitchen somebody starts to work. You do not know the way to the kitchen, and you do not have to. A **Server Action** is such a button: it is pressed in the browser and does something on the server.

## The first action

We use the guest book from the last note. Here are the two files again:

```ts
// lib/db.ts
import "server-only";
import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync("shop.db", { timeout: 5000 });

db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    message TEXT NOT NULL
  )
`);
```

```ts
// lib/entries.ts
import "server-only";
import { connection } from "next/server";
import { db } from "@/lib/db";

export type Entry = { id: number; name: string; message: string };

export async function getEntries(): Promise<Entry[]> {
  await connection();
  const rows = db.prepare("SELECT id, name, message FROM entries ORDER BY id DESC LIMIT 50").all();
  return rows.map((row) => ({ id: Number(row.id), name: String(row.name), message: String(row.message) }));
}

export function addEntry(name: string, message: string): void {
  db.prepare("INSERT INTO entries (name, message) VALUES (?, ?)").run(name, message);
}

export function deleteEntry(id: number): void {
  db.prepare("DELETE FROM entries WHERE id = ?").run(id);
}
```

Now come the actions:

```ts
// app/actions.ts
"use server";

import { refresh } from "next/cache";
import { addEntry, deleteEntry } from "@/lib/entries";

export async function writeEntry(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  if (name === "" || message === "" || message.length > 500) return;

  addEntry(name, message);
  refresh();
}

export async function removeEntry(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  deleteEntry(id);
  refresh();
}
```

- **`"use server"`** in the first line makes every exported function in this file an action.
- An action is always **`async`**.
- From a form, it gets the **`FormData`**, which you know already.
- **`refresh()`** says: "Something has changed. Draw the page again with fresh data."

And the page:

```tsx
// app/page.tsx
import { Suspense } from "react";
import { removeEntry, writeEntry } from "@/app/actions";
import { getEntries } from "@/lib/entries";

async function EntryList() {
  const entries = await getEntries();

  return (
    <ul>
      {entries.map((entry) => (
        <li key={entry.id}>
          <strong>{entry.name}:</strong> {entry.message}
          <form action={removeEntry}>
            <input type="hidden" name="id" value={entry.id} />
            <button aria-label={`Delete the entry from ${entry.name}`}>Delete</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function GuestBookPage() {
  return (
    <>
      <h1>Guest book</h1>
      <form action={writeEntry}>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" required maxLength={50} />
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" required maxLength={500} />
        <button>Write</button>
      </form>

      <Suspense fallback={<p>Loading the entries…</p>}>
        <EntryList />
      </Suspense>
    </>
  );
}
```

`<form action={writeEntry}>`: that is the whole connection. No `fetch`, no JSON, no `"use client"`. It even works if JavaScript is switched off or has not loaded yet.

After sending, React empties the form, and the new entry is there.

## What happens behind the scenes?

Next.js makes a hidden address from your function. When the form is sent, the browser sends a normal request (`POST`) to it. The code of your function **never** gets into the browser.

## The most important warning

Because there is an address behind it, **anybody can call your action**, even without your page. They can send whatever they want. So in every action:

1. **Check the data.** Is everything there? Is it the right kind? Is it too long?
2. **Check the person.** Are they logged in, and **may** they do this?

In our example, everybody can delete the entries of others. For a guest book on your own computer, this is fine. On the internet, it would be a disaster. In *Login*, you will repair this.

Do not say: "The button is only visible for the owner." The button does not protect anything.

## Calling an action without a form

From a Client Component, you can call an action like a normal function:

```tsx
// components/LikeButton.tsx
"use client";

import { useState, useTransition } from "react";
import { like } from "@/app/like";

export default function LikeButton({ startLikes }: { startLikes: number }) {
  const [likes, setLikes] = useState(startLikes);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const newLikes = await like();
      setLikes(newLikes);
    });
  }

  return (
    <button onClick={handleClick} disabled={isPending}>
      ♥ {likes}
    </button>
  );
}
```

```ts
// app/like.ts
"use server";

let likes = 12; // only for this example. A real app uses the database

export async function like(): Promise<number> {
  likes++;
  return likes;
}
```

```tsx
// app/like-test/page.tsx
import LikeButton from "@/components/LikeButton";

export default function LikePage() {
  return <LikeButton startLikes={12} />;
}
```

`startTransition` tells React: "Something is running here." So you know with `isPending` when you should switch off the button.

If you can, take a form. It is simpler and works everywhere.

## Going to another page afterwards

```ts
import { redirect } from "next/navigation";

export async function order(): Promise<void> {
  "use server";
  // save the order here
  redirect("/thank-you");
}
```

`redirect` stops the function at once. What stands below it does not run any more. So **do not put it into a `try`**, because the `catch` would catch it.

## Actions are for changing, not for loading

You could also load data with an action. But actions run **one after another**, and so the page gets slow. For loading, use Server Components.

## Common mistakes

- **Forgetting `"use server"`.** Then you get an error that a function cannot be passed to a Client Component.
- **Forgetting `refresh()`.** The data is saved, but the page shows the old state.
- **No check in the action.**
- **Trusting a hidden field.** `<input type="hidden" name="userId">` can be changed by anybody.

## Check yourself

1. What does `"use server"` at the top of a file mean?
2. Do you need `"use client"` for a form with an action?
3. Why must you check the data in the action again, although the form has `required`?
4. The entry is saved, but it does not appear. What is missing?

## Answers

1. All exported functions run on the server and can be called from the browser.
2. No. It works in a Server Component, and even without JavaScript.
3. Anybody can call the action without your form.
4. `refresh()` (or, with remembered data, `updateTag`, which comes in *Refreshing data*).
