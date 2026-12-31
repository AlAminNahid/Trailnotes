---
title: 'Route Handlers: your own API'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Sometimes, not a person but **another program** wants something from your app: a mobile app, a payment service, a colleague's script. They need data and not a page. For this you make an **API** with a file `route.ts`.

## Think of the delivery entrance

A restaurant has a beautiful entrance for guests. At the back, there is a **delivery entrance** for suppliers. There are no tablecloths there, but clear rules: delivery note, signature, done. `page.tsx` is the front entrance, and `route.ts` is the one at the back.

## Giving data

```ts
// app/api/drinks/route.ts
import { drinks } from "@/lib/drinks";

export async function GET() {
  return Response.json(drinks);
}
```

Open `/api/drinks`. You see JSON. The name of the function is the **method**: `GET`, `POST`, `PUT`, `PATCH` or `DELETE`.

The folder `api` is only a habit. A `route.ts` works everywhere, but **not** in the same folder as a `page.tsx`.

## One single drink

```ts
// app/api/drinks/[id]/route.ts
import { drinks } from "@/lib/drinks";

export async function GET(_request: Request, { params }: RouteContext<"/api/drinks/[id]">) {
  const { id } = await params;
  const drink = drinks.find((item) => item.id === id);

  if (!drink) return Response.json({ error: "We do not have this drink" }, { status: 404 });
  return Response.json(drink);
}
```

As with pages, `params` is a promise. And do not forget the right **status**: 404 means "does not exist".

## Receiving data

```ts
// app/api/orders/route.ts
import * as z from "zod";

const orderSchema = z.object({
  drink: z.string().min(1),
  cups: z.number().int().min(1).max(20),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const result = orderSchema.safeParse(body);

  if (!result.success) {
    return Response.json({ error: "Please send a drink and a number of cups from 1 to 20" }, { status: 400 });
  }

  // Save the order here
  return Response.json({ ok: true, order: result.data }, { status: 201 });
}
```

`request.json()` throws an error if the text is no JSON. `.catch(() => null)` makes `null` from it, and then our check says no.

| Status | Meaning |
| --- | --- |
| 200 | Fine |
| 201 | Something new was created |
| 400 | Your request is not correct |
| 401 | Who are you? Please log in |
| 403 | I know you, but you may not do this |
| 404 | Does not exist |
| 500 | Our mistake |

Try it with a small script:

```js
const response = await fetch("http://localhost:3000/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ drink: "latte", cups: 2 }),
});
console.log(response.status, await response.json());
```

## Do I need this at all?

Often **not**! This is the most common mistake of people who come from React:

| You want | Use |
| --- | --- |
| Show data on your page | A Server Component |
| Save a form | A Server Action |
| Data for a **mobile app** or another company | **Route Handler** |
| A message from another service (**webhook**) | **Route Handler** |
| A file, such as a CSV or a calendar | **Route Handler** |

Your own pages do not need an API. They can call the functions behind it directly.

## Example: a webhook

The payment service tells you: "The order has been paid." It calls your address. But anybody could call it! So you have to check whether it is really the service:

```ts
// app/api/menu-changed/route.ts
import { revalidateTag } from "next/cache";

export async function POST(request: Request) {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret || request.headers.get("x-webhook-secret") !== secret) {
    return Response.json({ error: "Unknown sender" }, { status: 401 });
  }

  revalidateTag("menu", "max");
  return Response.json({ ok: true });
}
```

Both sides know the same secret. Big services, such as Stripe, use a **signature** instead. Then follow their instructions exactly.

## Example: a file to download

```ts
// app/api/menu.csv/route.ts
import { drinks } from "@/lib/drinks";

export async function GET() {
  const lines = ["name;price", ...drinks.map((drink) => `${drink.name};${(drink.cents / 100).toFixed(2)}`)];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="menu.csv"',
    },
  });
}
```

Link to it with a normal `<a href="/api/menu.csv">`, and not with `<Link>`, because it is not a page.

## Is the answer remembered?

It follows the same rules as for pages. `/api/drinks` above reads only a fixed list, so Next.js prepares the answer while building. If your data comes from a database, it is read fresh for each request. If you want to remember it, put `"use cache"` into a **function of its own**, because it does not work directly in `GET`.

## Protecting it

An API is public. So for everything that is not meant for everybody:

- Check **who** is asking, with a key or a login.
- Check **all** data that comes in.
- Limit **how often** somebody may ask. Hosting services and packages such as `@upstash/ratelimit` help you.
- Do not send internal details in error messages.

## Common mistakes

- **An API for your own pages.** Call the function directly.
- **`route.ts` and `page.tsx` in one folder.** This does not work.
- **Always status 200,** even for errors.
- **A webhook without a check.**

## Check yourself

1. What is the difference between `page.tsx` and `route.ts`?
2. You want to show orders on your own page. Do you need a Route Handler?
3. Somebody sends a wrong order. Which status do you give back?
4. How do you protect a webhook?

## Answers

1. A page is for people, and a Route Handler gives data to programs.
2. No. A Server Component can read them directly.
3. 400.
4. Check a secret or a signature that only the real sender knows.
