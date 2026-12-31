---
title: Login and permissions
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Not everybody may see everything. In this note, you will learn how a login works **behind the scenes**: with a password that nobody can read, and a card that the browser shows at every visit.

## Think of the cloakroom in a theatre

You hand in your coat and get a **number**. Later, you show only the number, and you get your coat. On the number there is no name and nothing about you. Only the cloakroom knows which coat belongs to it.

A login works in the same way:

1. You show **once** who you are (email and password).
2. You get a **number** (the session). The browser keeps it in a **cookie**.
3. At every visit, the browser shows the number, and the server looks up who you are.

## Two questions

You know them from the Backend subject:

- **Authentication:** Who are you?
- **Authorization:** What may you do?

Both must be answered **on the server**, and each time anew.

## Do I write this myself?

**For a real app: better not.** Logins have many dangerous details: forgotten passwords, login with Google, protection against attacks. Take something finished, such as **Better Auth**, **Auth.js** or **Clerk**.

But you should **understand** what they do. So we build the smallest possible version here: a login for the staff of the café, with one password.

## Step 1: a password that nobody can read

**Never store a password as it is.** If somebody steals your database, they would have all of them. You store only a **hash**, a kind of fingerprint. You can calculate the fingerprint from the password, but not the password from the fingerprint.

```ts
// lib/password.ts
import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify<string, string, number, Buffer>(scrypt);

export async function isRightPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;

  const expected = Buffer.from(hash, "hex");
  const actual = await scryptAsync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}
```

- **`scrypt`** is slow on purpose. So an attacker cannot try millions of passwords per second.
- **The salt** is a random text that is added. Without it, two people with the same password would have the same fingerprint.
- **`timingSafeEqual`** compares so that nobody can guess something from the time it takes.

Create the fingerprint once with this small script. Save it as `hash.mjs`, and run `node hash.mjs "your password"`:

```js
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password) throw new Error('Use it like this: node hash.mjs "your password"');

const salt = randomBytes(16).toString("hex");
console.log(`STAFF_PASSWORD_HASH="${salt}:${scryptSync(password, salt, 64).toString("hex")}"`);
```

Copy the line into `.env.local`.

## Step 2: the sessions

```ts
// lib/db.ts
import "server-only";
import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync("shop.db", { timeout: 5000 });

db.exec("CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)");
```

```ts
// lib/session.ts
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";

const COOKIE = "session";
const ONE_WEEK = 60 * 60 * 24 * 7; // in seconds

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + ONE_WEEK * 1000;

  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db.prepare("INSERT INTO sessions (token_hash, expires_at) VALUES (?, ?)").run(hashToken(token), expiresAt);

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_WEEK,
  });
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE)?.value;
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  cookieStore.delete(COOKIE);
}

export const isStaff = cache(async (): Promise<boolean> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;

  const row = db.prepare("SELECT expires_at FROM sessions WHERE token_hash = ?").get(hashToken(token));
  return row !== undefined && Number(row.expires_at) > Date.now();
});

export async function requireStaff(): Promise<void> {
  if (!(await isStaff())) redirect("/login");
}
```

This is the cloakroom. The token is the number, and the table knows which numbers are valid. In the table, there is again only a fingerprint. So a stolen database does not help to log in.

**The settings of the cookie are important:**

| Setting | Protects against |
| --- | --- |
| `httpOnly` | JavaScript in the page cannot read it. So a smuggled-in script cannot steal it |
| `secure` | It is sent only over HTTPS |
| `sameSite: "lax"` | Other websites cannot send forms in your name |
| `maxAge` | It ends after a week |

## Step 3: log in and out

```ts
// app/login/actions.ts
"use server";

import { redirect } from "next/navigation";
import { isRightPassword } from "@/lib/password";
import { createSession, deleteSession } from "@/lib/session";

export async function login(_previous: string, formData: FormData): Promise<string> {
  const password = String(formData.get("password") ?? "");

  if (!(await isRightPassword(password, process.env.STAFF_PASSWORD_HASH ?? ""))) {
    return "This password is not right.";
  }

  await createSession();
  redirect("/staff");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
```

```tsx
// app/login/LoginForm.tsx
"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginForm() {
  const [message, action, isPending] = useActionState(login, "");

  return (
    <form action={action}>
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required />
      <button disabled={isPending}>Log in</button>
      <p role="alert">{message}</p>
    </form>
  );
}
```

```tsx
// app/login/page.tsx
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <>
      <h1>Log in</h1>
      <LoginForm />
    </>
  );
}
```

## Step 4: protect the page

```tsx
// app/staff/page.tsx
import { Suspense } from "react";
import { logout } from "@/app/login/actions";
import { requireStaff } from "@/lib/session";

async function StaffArea() {
  await requireStaff();

  return (
    <>
      <p>Today, 184 cups were sold.</p>
      <form action={logout}>
        <button>Log out</button>
      </form>
    </>
  );
}

export default function StaffPage() {
  return (
    <>
      <h1>For the staff</h1>
      <Suspense fallback={<p>One moment…</p>}>
        <StaffArea />
      </Suspense>
    </>
  );
}
```

The check reads a cookie. So it is different for each visitor and stands inside a `Suspense`.

## Step 5: protect every action too

This is the part that most people forget. **A protected page does not protect its actions.** Everybody can call them directly:

```ts
// app/staff/actions.ts
"use server";

import { requireStaff } from "@/lib/session";

export async function changePrice(formData: FormData): Promise<void> {
  await requireStaff(); // always the first line!
  console.log("New price:", formData.get("price"));
}
```

Best of all, check where the data is **read and written**, that is in your data access layer. Then you cannot forget it in any page.

And do not check it only in the **layout**. A layout is not run again when somebody moves from page to page, so the check would be skipped.

## "May this person do this?"

With several users, there is a second question. Sara is logged in and opens `/orders/8`. But order 8 belongs to Ali! So put the user into the question to the database:

```sql
SELECT * FROM orders WHERE id = ? AND user_id = ?
```

If nothing is found, show "not found". Do not say "This belongs to somebody else", because then she would know that it exists.

## What is still missing

Our example is good for understanding, but not enough for a bank. Missing, for example:

- **a limit for attempts.** At the moment, somebody can try passwords for ever,
- several users, forgotten passwords, a second factor,
- an email when somebody logs in from a new device.

This is why ready-made solutions are worth it.

## Common mistakes

- **Storing the password as it is.**
- **Checking only the page** and not the actions.
- **Checking only in the browser** or only in the layout.
- **A user id in a hidden field.** Always take it from the session.
- **"No account with this email".** With this, you tell strangers who is registered. Say: "Email or password is not right."

## Check yourself

1. What is in the cookie?
2. Why do you store only a hash of the password?
3. Your page is protected. Why does the action also need a check?
4. What does `httpOnly` do?

## Answers

1. A random number that says nothing about the person. Only the server knows what belongs to it.
2. If the database is stolen, nobody can read the passwords.
3. An action has its own address. Anybody can call it without your page.
4. JavaScript in the browser cannot read the cookie, so a smuggled-in script cannot steal it.
