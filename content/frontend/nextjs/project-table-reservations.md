---
title: 'Project: table reservations'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

The last project is a real app, with everything that you have learned: guests reserve a table, and the staff see the list after a login. If you build this, you can build most things.

## What it does

**For guests**

- `/`: how many seats are free in the next days
- `/reserve`: a form with checks. If a day is full, there is a clear message
- After sending, they see a page with a thank-you

**For the staff**

- `/login`: login with a password
- `/staff`: all reservations of a day, with "Cancel"

## What you practise

A database with SQL, Server Actions, Zod, `useActionState`, sessions, protected pages **and** actions, `Suspense`, and `searchParams`.

## Plan first

**The most difficult question comes first:** there are 20 seats. Two guests want the last four at the same moment. How do you make sure that they are not given away twice?

The **wrong** way has two steps: first *look* whether something is free, and then *save*. Between the two steps, somebody else can be quicker. (You know this from the note *What is system design?*)

The **right** way is **one single step** in the database: "Save it, but only if there are still enough seats." SQL can do this.

**The files:**

| File | Job |
| --- | --- |
| `lib/db.ts` | Opens the database |
| `lib/reservations.ts` | All questions about reservations |
| `lib/password.ts`, `lib/session.ts` | From *Login*, unchanged |
| `app/login/...` | From *Login*, unchanged |
| `app/reserve/...`, `app/staff/...` | Pages and actions |

## Build it step by step

1. Create the database and `lib/reservations.ts`.
2. Build the form, first without the check for free seats.
3. Add the check. Test it: 8 + 8 + 5 people must not work.
4. Build the start page with the free seats.
5. Copy the login from the note, and build `/staff`.
6. Add "Cancel", and protect the **action** too.

## Hints

- Save the date as a text, such as `2027-01-15`. You can compare it with `<` and `>`.
- `result.changes` tells you how many rows were changed. If it is 0, the day was full.
- `redirect` belongs at the end of the action, and not into a `try`.

## One solution

Take these files **unchanged** from *Login*: `lib/password.ts`, `lib/session.ts`, `app/login/actions.ts`, `app/login/LoginForm.tsx` and `app/login/page.tsx`. Install Zod with `npm install zod`, and write your `STAFF_PASSWORD_HASH` into `.env.local`.

`lib/db.ts`:

```ts
// lib/db.ts
import "server-only";
import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync("cafe.db", { timeout: 5000 });

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);

  CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    guests INTEGER NOT NULL,
    date TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS reservations_by_date ON reservations (date);
`);
```

`lib/reservations.ts`:

```ts
// lib/reservations.ts
import "server-only";
import { connection } from "next/server";
import * as z from "zod";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";

export const SEATS = 20;

export const reservationSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(50, "This name is too long"),
  guests: z.coerce.number("Please enter a number").int("Please enter a whole number").min(1, "At least 1 person").max(8, "For more than 8 people, please call us"),
  date: z.iso.date("Please choose a date").refine((date) => date >= dayFromNow(0), "This day is already over"),
});

export type NewReservation = z.infer<typeof reservationSchema>;
export type Reservation = { id: number; name: string; guests: number };

export function dayFromNow(days: number): string {
  const day = new Date();
  day.setDate(day.getDate() + days);
  const month = String(day.getMonth() + 1).padStart(2, "0");
  return `${day.getFullYear()}-${month}-${String(day.getDate()).padStart(2, "0")}`;
}

// One single step: save it only if there are enough seats left
export function addReservation({ name, guests, date }: NewReservation): boolean {
  const result = db
    .prepare(
      `INSERT INTO reservations (name, guests, date)
       SELECT ?, ?, ?
       WHERE (SELECT COALESCE(SUM(guests), 0) FROM reservations WHERE date = ?) + ? <= ?`,
    )
    .run(name, guests, date, date, guests, SEATS);
  return Number(result.changes) === 1;
}

export async function getFreeSeats(days: number): Promise<{ date: string; free: number }[]> {
  await connection();
  const count = db.prepare("SELECT COALESCE(SUM(guests), 0) AS taken FROM reservations WHERE date = ?");

  return Array.from({ length: days }, (_, index) => {
    const date = dayFromNow(index);
    return { date, free: SEATS - Number(count.get(date)?.taken ?? 0) };
  });
}

export async function getReservations(date: string): Promise<Reservation[]> {
  await requireStaff();
  const rows = db.prepare("SELECT id, name, guests FROM reservations WHERE date = ? ORDER BY id").all(date);
  return rows.map((row) => ({ id: Number(row.id), name: String(row.name), guests: Number(row.guests) }));
}

export async function cancelReservation(id: number): Promise<void> {
  await requireStaff();
  db.prepare("DELETE FROM reservations WHERE id = ?").run(id);
}
```

`app/layout.tsx`:

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Bean & Cup", template: "%s | Bean & Cup" },
  description: "Reserve your table at Bean & Cup",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="text-gray-900">
        <header className="border-b border-gray-200">
          <nav className="mx-auto flex max-w-2xl flex-wrap gap-x-6 gap-y-2 px-4 py-4" aria-label="Main">
            <Link href="/" className="font-bold text-amber-900">
              Bean &amp; Cup
            </Link>
            <Link href="/reserve" className="hover:underline">
              Reserve
            </Link>
            <Link href="/staff" className="ml-auto text-gray-600 hover:underline">
              Staff
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
```

`app/page.tsx`:

```tsx
// app/page.tsx
import Link from "next/link";
import { Suspense } from "react";
import { getFreeSeats } from "@/lib/reservations";

async function FreeSeats() {
  const days = await getFreeSeats(7);

  return (
    <ul className="mt-4 divide-y divide-gray-200">
      {days.map(({ date, free }) => (
        <li key={date} className="flex justify-between py-3">
          <span className="tabular-nums">{date}</span>
          <span>{free === 0 ? "Full" : `${free} seats free`}</span>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <>
      <h1 className="text-3xl font-bold">A table for you</h1>
      <Link href="/reserve" className="mt-6 inline-block rounded-lg bg-amber-800 px-6 py-3 font-semibold text-white">
        Reserve now
      </Link>

      <h2 className="mt-10 text-xl font-bold">The next days</h2>
      <Suspense fallback={<div className="mt-4 h-80 animate-pulse rounded-lg bg-gray-100" role="status" aria-label="Loading" />}>
        <FreeSeats />
      </Suspense>
    </>
  );
}
```

`app/reserve/actions.ts`:

```ts
// app/reserve/actions.ts
"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { addReservation, reservationSchema } from "@/lib/reservations";

export type FormState = {
  message: string;
  errors: { name?: string[]; guests?: string[]; date?: string[] };
  values: { name: string; guests: string; date: string };
};

export async function reserve(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    guests: String(formData.get("guests") ?? ""),
    date: String(formData.get("date") ?? ""),
  };

  const result = reservationSchema.safeParse(values);
  if (!result.success) {
    return { message: "Please check your entries.", errors: z.flattenError(result.error).fieldErrors, values };
  }

  if (!addReservation(result.data)) {
    return { message: "Unfortunately, there are not enough free seats on this day.", errors: {}, values };
  }

  redirect("/reserve/thank-you");
}
```

`app/reserve/ReservationForm.tsx`:

```tsx
// app/reserve/ReservationForm.tsx
"use client";

import { useActionState } from "react";
import type { ComponentProps } from "react";
import { reserve, type FormState } from "./actions";

const start: FormState = { message: "", errors: {}, values: { name: "", guests: "2", date: "" } };

function Field({ label, errors, ...rest }: ComponentProps<"input"> & { label: string; errors?: string[] }) {
  const errorId = `${rest.id}-error`;
  return (
    <div>
      <label htmlFor={rest.id} className="font-medium">
        {label}
      </label>
      <input
        className="mt-1 w-full rounded-lg border border-gray-500 px-3 py-2 aria-invalid:border-red-700"
        aria-invalid={!!errors}
        aria-describedby={errors ? errorId : undefined}
        {...rest}
      />
      {errors && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {errors[0]}
        </p>
      )}
    </div>
  );
}

export default function ReservationForm() {
  const [state, action, isPending] = useActionState(reserve, start);

  return (
    <form action={action} noValidate className="mt-6 grid gap-5">
      <Field label="Name" id="name" name="name" autoComplete="name" defaultValue={state.values.name} errors={state.errors.name} />
      <Field label="People" id="guests" name="guests" type="number" min={1} max={8} defaultValue={state.values.guests} errors={state.errors.guests} />
      <Field label="Date" id="date" name="date" type="date" defaultValue={state.values.date} errors={state.errors.date} />

      <button disabled={isPending} className="cursor-pointer rounded-lg bg-amber-800 px-6 py-3 font-semibold text-white disabled:opacity-50">
        {isPending ? "Please wait…" : "Reserve"}
      </button>
      <p role="alert">{state.message}</p>
    </form>
  );
}
```

`app/reserve/page.tsx`:

```tsx
// app/reserve/page.tsx
import type { Metadata } from "next";
import ReservationForm from "./ReservationForm";

export const metadata: Metadata = { title: "Reserve a table" };

export default function ReservePage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Reserve a table</h1>
      <ReservationForm />
    </>
  );
}
```

`app/reserve/thank-you/page.tsx`:

```tsx
// app/reserve/thank-you/page.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

export default function ThankYouPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Thank you!</h1>
      <p className="mt-2">Your table is reserved. We are looking forward to seeing you.</p>
      <Link href="/" className="mt-6 inline-block text-amber-900 underline">
        Back to the start page
      </Link>
    </>
  );
}
```

`app/staff/actions.ts`:

```ts
// app/staff/actions.ts
"use server";

import { refresh } from "next/cache";
import { cancelReservation } from "@/lib/reservations";

export async function cancel(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await cancelReservation(id); // checks the login
  refresh();
}
```

`app/staff/page.tsx`:

```tsx
// app/staff/page.tsx
import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import * as z from "zod";
import { logout } from "@/app/login/actions";
import { dayFromNow, getReservations } from "@/lib/reservations";
import { requireStaff } from "@/lib/session";
import { cancel } from "./actions";

export const metadata: Metadata = { title: "Reservations", robots: { index: false } };

const buttonLook = "cursor-pointer rounded-lg border border-gray-500 px-4 py-2 hover:bg-gray-100";

async function StaffArea({ searchParams }: { searchParams: PageProps<"/staff">["searchParams"] }) {
  await requireStaff();

  const params = await searchParams;
  const date = z.iso.date().safeParse(params.date).data ?? dayFromNow(0);
  const reservations = await getReservations(date);
  const total = reservations.reduce((sum, reservation) => sum + reservation.guests, 0);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <Form action="/staff" className="flex items-end gap-2">
          <div>
            <label htmlFor="date" className="block font-medium">
              Day
            </label>
            <input key={date} id="date" name="date" type="date" defaultValue={date} className="rounded-lg border border-gray-500 px-3 py-2" />
          </div>
          <button className={buttonLook}>Show</button>
        </Form>
        <form action={logout}>
          <button className={buttonLook}>Log out</button>
        </form>
      </div>

      <p className="mt-6 font-medium" role="status">
        {reservations.length} reservations, {total} people
      </p>
      <ul className="mt-2 divide-y divide-gray-200">
        {reservations.map((reservation) => (
          <li key={reservation.id} className="flex items-center justify-between gap-4 py-3">
            <span className="min-w-0 wrap-break-word">
              {reservation.name}, {reservation.guests} people
            </span>
            <form action={cancel}>
              <input type="hidden" name="id" value={reservation.id} />
              <button className={buttonLook} aria-label={`Cancel the reservation of ${reservation.name}`}>
                Cancel
              </button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function StaffPage({ searchParams }: PageProps<"/staff">) {
  return (
    <>
      <h1 className="text-3xl font-bold">Reservations</h1>
      <Suspense fallback={<p className="mt-6">One moment…</p>}>
        <StaffArea searchParams={searchParams} />
      </Suspense>
    </>
  );
}
```

`app/error.tsx`:

```tsx
// app/error.tsx
"use client";

export default function PageError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2">This is our fault. Please try again.</p>
      <button onClick={() => retry()} className="mt-4 cursor-pointer rounded-lg border border-gray-500 px-4 py-2">
        Try again
      </button>
    </div>
  );
}
```

## Look at it again

- **`addReservation` looks and saves in one step.** The `WHERE` belongs to the `INSERT`. Nobody can come in between.
- **`requireStaff()` is in `lib/reservations.ts`,** that is, directly at the data. No matter from which page or action somebody comes, the check is always there. So the action `cancel` is protected too.
- **The names of the guests are private.** On the start page, only numbers are shown, and `getFreeSeats` gives back no names at all.
- **Only two Client Components:** the two forms with messages (and `error.tsx`). Everything else runs on the server.
- **`safeParse(params.date).data ?? dayFromNow(0)`**: if there is nonsense in the address, today is shown.
- **After a reservation comes `redirect`.** If somebody reloads the thank-you page, nothing is sent twice.

## Check it

- [ ] Reserve for 8, 8 and 5 people on the same day. Is the last one refused, and are your entries still in the form?
- [ ] Try a day in the past, 0 people, and an empty name.
- [ ] Open `/staff` in a private window. Do you get to the login?
- [ ] Cancel a reservation. Do the free seats on the start page change?
- [ ] Log out and press "Back". Can you still cancel something?
- [ ] Is it all possible with the keyboard, and on a phone?

## Make it better

1. Send the guest an email after the reservation, for example with **Resend**.
2. Give every guest a secret link with which they can cancel by themselves.
3. Limit how often somebody may try a password.
4. Change to PostgreSQL with Drizzle, and publish your app.
5. Write an end-to-end test: reserve, log in, cancel.

**Look back for a moment.** You started with `<h1>Hello</h1>`. Now you can plan, build, protect and publish a complete app: HTML, CSS, Tailwind, TypeScript, React and Next.js. From here on, there is only one teacher left: your own projects.
