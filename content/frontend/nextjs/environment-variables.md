---
title: Environment variables and secrets
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Your app needs things that are secret, such as the password of the database. And some things are different on your computer and on the internet, such as addresses. Both do not belong into the code. They belong into **environment variables**.

## Think of a key box

You do not write the code of the alarm system on the front door. You keep it in a small key box inside. Everybody who works there knows where the box is, but nobody sees it from outside. The file `.env.local` is this key box.

## Creating one

Create a file with the name `.env.local` in the main folder:

```text
DATABASE_URL="postgres://user:password@localhost:5432/shop"
WEATHER_KEY="abc123"
NEXT_PUBLIC_SHOP_NAME="Bean & Cup"
```

**Restart `npm run dev`** if a change is not picked up. In your code, you read it like this:

```tsx
// app/page.tsx
export default function HomePage() {
  const hasKey = Boolean(process.env.WEATHER_KEY);
  return (
    <>
      <h1>{process.env.NEXT_PUBLIC_SHOP_NAME ?? "Our shop"}</h1>
      <p>{hasKey ? "The weather works" : "The key for the weather is missing"}</p>
    </>
  );
}
```

## Public or secret?

This is the most important rule in this note:

| Name | Who can read it? |
| --- | --- |
| `WEATHER_KEY` | Only the **server** |
| `NEXT_PUBLIC_SHOP_NAME` | **Everybody.** It is written into the JavaScript for the browser |

Everything that begins with **`NEXT_PUBLIC_`** is public. Everything else is secret.

If you use a secret variable in a Client Component, it is simply **empty** there. If you then think "Let me put `NEXT_PUBLIC_` in front, and it works", **stop!** You would publish your secret. Move the code to the server instead.

## Never into Git

The file `.gitignore` in a new project already contains `.env*`. Check it. A secret that was once in Git is there **for ever**, even if you delete the file later.

If it has happened: do not only delete it. Go to the service and **create a new key**. The old one is burnt.

So that others know which variables they need, put a file `.env.example` with empty values into Git (and allow it in `.gitignore` with `!.env.example`):

```text
DATABASE_URL=""
WEATHER_KEY=""
```

## On the internet

`.env.local` stays on your computer. On your hosting service, you enter the values in the settings, usually under "Environment Variables". Take **different** keys there than on your computer.

One thing to know: `NEXT_PUBLIC_` values are fixed **while building**. If you change one, you have to build again.

## Check them at the start

If a variable is missing, you want to know it at once, and not when the first visitor comes. A small file helps:

```ts
// lib/env.ts
import "server-only";
import * as z from "zod";

const schema = z.object({
  DATABASE_URL: z.url("DATABASE_URL is missing or is not an address"),
  WEATHER_KEY: z.string().min(1, "WEATHER_KEY is missing"),
});

export function readEnv() {
  return schema.parse(process.env);
}
```

And TypeScript knows from now on that `readEnv().WEATHER_KEY` is a text and not `undefined`.

## Several files

| File | When is it used? | In Git? |
| --- | --- | --- |
| `.env.local` | Always, on your computer | **No** |
| `.env.development` | With `npm run dev` | Yes, if there is no secret in it |
| `.env.production` | With `build` and `start` | Yes, if there is no secret in it |

For most projects, `.env.local` is enough.

## Common mistakes

- **`NEXT_PUBLIC_` in front of a secret.**
- **The file is in Git.**
- **Forgetting the variables on the hosting service.** "On my computer it works!"
- **A space around the `=`,** or a missing quotation mark around a value with special characters.

## Check yourself

1. Who can read `NEXT_PUBLIC_API_URL`?
2. In your Client Component, `process.env.SECRET` is empty. What do you do?
3. A key was in Git for five minutes. What now?
4. Your app works at home but not on the internet. What do you check first?

## Answers

1. Everybody who opens your page.
2. Move the code that needs it to the server. Never rename it to `NEXT_PUBLIC_`.
3. Create a new key at the service and switch off the old one.
4. Whether all environment variables have been entered at the hosting service.
