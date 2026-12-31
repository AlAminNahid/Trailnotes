---
title: Forms with checks and messages
reviewed: 2026-12-30
reviewEveryMonths: 6
---

A good form tells you what is wrong, and it does not throw away what you have typed. For this we bring together what you know: Server Actions and `useActionState` from React.

## Think of a friendly official

At the office, you hand in a form. A bad official says "Wrong!" and throws it into the bin. A good one says: "The phone number is missing here", and gives the form **back to you with everything that you have filled in**.

## The checks: with Zod

You could write each check by hand. With more than two fields, people use the library **Zod**. You describe **once** what is right, and get the check and the type:

```bash
npm install zod
```

```ts
// lib/reservation.ts
import * as z from "zod";

export const reservationSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(50, "This name is too long"),
  guests: z.coerce.number("Please enter a number").int().min(1, "At least 1 person").max(8, "For more than 8 people, please call us"),
  date: z.iso.date("Please choose a date"),
});

export type Reservation = z.infer<typeof reservationSchema>;
```

- **`z.string().trim().min(2, "...")`**: a text, without spaces at the ends, with at least 2 letters. Behind it stands the message.
- **`z.coerce.number()`**: everything from a form is text. `coerce` turns it into a number first.
- **`z.infer`** makes the TypeScript type from it. So you do not have to write it twice.

## The action gives an answer

```ts
// app/reserve/actions.ts
"use server";

import * as z from "zod";
import { reservationSchema } from "@/lib/reservation";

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

  // Save it in the database here
  const { name, guests, date } = result.data;

  return {
    message: `Thank you, ${name}! We have reserved a table for ${guests} on ${date}.`,
    errors: {},
    values: { name: "", guests: "2", date: "" },
  };
}
```

- The action now gets **two** things: the last state and the form data. `useActionState` wants it this way.
- **`safeParse`** checks without throwing an error. In `result.success` stands whether everything is right.
- **`z.flattenError`** sorts the messages by field.
- We give back **`values`**, so nobody has to type everything again.

Notice: a wrong entry is **not** an error with `throw`. It is something normal, so we give back an answer.

## The form

Because it uses a hook, it is a Client Component:

```tsx
// app/reserve/ReservationForm.tsx
"use client";

import { useActionState } from "react";
import { reserve, type FormState } from "./actions";

const start: FormState = { message: "", errors: {}, values: { name: "", guests: "2", date: "" } };

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages) return null;
  return <p id={id} className="text-red-700">{messages[0]}</p>;
}

export default function ReservationForm() {
  const [state, action, isPending] = useActionState(reserve, start);

  return (
    <form action={action} noValidate>
      <label htmlFor="name">Name</label>
      <input id="name" name="name" defaultValue={state.values.name} aria-invalid={!!state.errors.name} aria-describedby="name-error" />
      <FieldError id="name-error" messages={state.errors.name} />

      <label htmlFor="guests">People</label>
      <input id="guests" name="guests" type="number" defaultValue={state.values.guests} aria-invalid={!!state.errors.guests} aria-describedby="guests-error" />
      <FieldError id="guests-error" messages={state.errors.guests} />

      <label htmlFor="date">Date</label>
      <input id="date" name="date" type="date" defaultValue={state.values.date} aria-invalid={!!state.errors.date} aria-describedby="date-error" />
      <FieldError id="date-error" messages={state.errors.date} />

      <button disabled={isPending}>{isPending ? "Please wait…" : "Reserve"}</button>
      <p role="status">{state.message}</p>
    </form>
  );
}
```

```tsx
// app/reserve/page.tsx
import ReservationForm from "./ReservationForm";

export default function ReservePage() {
  return (
    <>
      <h1>Reserve a table</h1>
      <ReservationForm />
    </>
  );
}
```

The page itself stays on the server. Only the form is a Client Component.

- **`defaultValue={state.values.name}`** brings back what was typed. React empties the form after every action, and with this it is filled in again.
- **`aria-invalid` and `aria-describedby`** connect the message with its field, so that a screen reader reads it too.
- **`noValidate`** switches off the bubbles of the browser. So you see our own messages. You can also leave it out and use both: the browser checks first, and the server checks in any case.

## A send button for all forms

```tsx
// components/SubmitButton.tsx
"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="disabled:opacity-50">
      {pending ? "Please wait…" : children}
    </button>
  );
}
```

You know it from the React notes. With this small component, your forms can stay on the server if they need no messages.

## Checks that only the server can do

Some rules cannot be checked in the browser at all:

- Is there still a table free on this day?
- Is this email address already taken?
- Is the date not in the past? (The clock in the browser can be wrong.)

Do this after `safeParse`, and give back a message in the same way.

## Common mistakes

- **Throwing an error for wrong entries.** Then the visitor sees the error page. Give back an answer.
- **Not giving the values back.** People hate nothing more than typing everything twice.
- **Checking only in the browser.**
- **The two parameters in the wrong order.** With `useActionState`, the state comes first, and then the `FormData`.

## Check yourself

1. What do you get from a Zod schema?
2. Why does the action give back an answer and not throw an error?
3. What does `defaultValue={state.values.name}` do?
4. Which check can only the server do?

## Answers

1. The check, with its messages, and the TypeScript type.
2. A wrong entry is something normal. The visitor should see a message at the form, and not an error page.
3. It puts back what the person has typed, because React empties the form after the action.
4. For example, whether a table is still free, or whether an email address is already taken.
