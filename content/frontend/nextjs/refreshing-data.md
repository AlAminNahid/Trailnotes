---
title: Refreshing remembered data
reviewed: 2026-12-30
reviewEveryMonths: 6
---

With `"use cache"`, your page is very quick. But what if the owner changes a price? The visitors should not see the old one for another hour. You have to **throw away the old pot of soup**.

## Think of labels on the pots

In a big kitchen, there are many pots. Each has a label: "Soup", "Sauce". If the soup has gone bad, you say: "Throw away everything with the label *Soup*." The sauces stay. In Next.js, such a label is called a **tag**.

## Two ways

| | By time | On command |
| --- | --- | --- |
| How? | `cacheLife("hours")` | `cacheTag("menu")` and then `updateTag("menu")` |
| Good for | Things from outside that you cannot watch | Changes that **you** make in your app |

You can use both together: a long time, and throw it away at once if something changes.

## Put a label on it

```ts
// lib/db.ts
import "server-only";
import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync("shop.db", { timeout: 5000 });

db.exec(`
  CREATE TABLE IF NOT EXISTS prices (id TEXT PRIMARY KEY, name TEXT NOT NULL, cents INTEGER NOT NULL);
  INSERT OR IGNORE INTO prices VALUES ('espresso', 'Espresso', 200), ('latte', 'Latte', 350);
`);
```

```ts
// lib/prices.ts
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export type Price = { id: string; name: string; cents: number };

export async function getPrices(): Promise<Price[]> {
  "use cache";
  cacheLife("max");
  cacheTag("prices");

  const rows = db.prepare("SELECT id, name, cents FROM prices ORDER BY name").all();
  return rows.map((row) => ({ id: String(row.id), name: String(row.name), cents: Number(row.cents) }));
}

export function setPrice(id: string, cents: number): void {
  db.prepare("UPDATE prices SET cents = ? WHERE id = ?").run(cents, id);
}
```

`cacheLife("max")` means: "Keep it as long as you like." We can do that, because we throw it away ourselves when something changes. (`connection()` is not needed here. We **want** the result to be remembered.)

## Throw it away

```ts
// app/actions.ts
"use server";

import { updateTag } from "next/cache";
import { setPrice } from "@/lib/prices";

export async function changePrice(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const cents = Math.round(Number(formData.get("price")) * 100);
  if (!Number.isInteger(cents) || cents <= 0) return;

  setPrice(id, cents);
  updateTag("prices");
}
```

```tsx
// app/page.tsx
import { changePrice } from "@/app/actions";
import { getPrices } from "@/lib/prices";

export default async function PricePage() {
  const prices = await getPrices();

  return (
    <>
      <h1>Prices</h1>
      <ul>
        {prices.map((price) => (
          <li key={price.id}>
            {price.name}: €{(price.cents / 100).toFixed(2)}
            <form action={changePrice}>
              <input type="hidden" name="id" value={price.id} />
              <input name="price" type="number" step="0.01" min="0.01" aria-label={`New price for ${price.name}`} required />
              <button>Change</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
```

`updateTag("prices")` throws away **everything** with this label and draws the page again. The person who changed the price sees the new one at once. All other visitors get it with their next visit.

The order matters: **first** save, **then** throw away. The other way round, somebody could cook the old soup again in between.

(In a real app, only staff may change prices. This check is still missing here.)

## Three commands

There are three similar functions. This table helps you to choose:

| Command | What does it do? | Use it when |
| --- | --- | --- |
| `updateTag("prices")` | Throws it away. The next one waits for the fresh result | **After a form.** People want to see their change |
| `revalidateTag("prices", "max")` | Shows the old one once more and cooks a new one in the background | A few seconds do not matter, for example for a blog |
| `refresh()` | Draws the page again. Remembered data stays | The data is **not** remembered |

`updateTag` works only in Server Actions. `revalidateTag` also works in a Route Handler (next note), for example when another system tells you: "The menu has changed."

There is also `revalidatePath("/menu")`. It refreshes everything on one page. With tags, you say more exactly what you mean.

## Good labels

One function may have several labels:

```ts
import { cacheLife, cacheTag } from "next/cache";

export async function getDrink(id: string) {
  "use cache";
  cacheLife("max");
  cacheTag("drinks", `drink-${id}`);
  // ask the database here
  return { id };
}
```

If one drink changes, you call `updateTag("drink-latte")`, and the others stay. If you have imported a completely new menu, you call `updateTag("drinks")`.

Keep the names in one place, so you make no typing mistake. A wrong label throws away nothing, and there is **no error message**.

## "My page still shows old data"

Go through this list:

1. Is `cacheTag` in the function, and is the name **exactly** the same?
2. Do you call `updateTag` **after** saving?
3. Is the data remembered at all? If not, you need `refresh()`.
4. Do you read with SQLite, without a cache and without `connection()`? Then the data is from the time when your app was built.
5. Did you test with `npm run dev`? Test again with `build` and `start`.

## Common mistakes

- **Forgetting to throw it away** after a change.
- **First `updateTag`, then save.**
- **`revalidateTag` after a form.** The person sees the old price first and thinks that it did not work.
- **Different spelling:** `"price"` here and `"prices"` there.

## Check yourself

1. What is a tag for?
2. A guest writes a comment and should see it at once. Which command do you take?
3. Your data is not remembered. What do you call after a change?
4. Why should you save first and throw away afterwards?

## Answers

1. You can throw away certain remembered results on command.
2. `updateTag`.
3. `refresh()`.
4. Otherwise, somebody could load the old data in between, and it would be remembered again.
