---
title: Forms with actions
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Sending a form takes time. In the meantime, you want to switch off the button, show "Sending…", and then show an error or a thank-you. Since React 19, there are special tools for this.

## Think of a letterbox with a light

You throw a letter in. A light shows "on its way". When it goes green, the letter has arrived, and when it goes red, something was wrong. You do not have to run after the postman. The letterbox tells you.

## By hand

This is how you would do it with what you know:

```tsx
import { useState } from "react";
import type { SubmitEvent } from "react";

async function sendOrder(drink: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  if (drink === "Cola") throw new Error("We have no cola");
}

export default function App() {
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const drink = String(new FormData(event.currentTarget).get("drink"));

    setIsSending(true);
    try {
      await sendOrder(drink);
      setMessage(`${drink} is on its way`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="drink">Drink</label>
      <input id="drink" name="drink" required />
      <button disabled={isSending}>{isSending ? "Sending…" : "Order"}</button>
      <p role="status">{message}</p>
    </form>
  );
}
```

This is correct. But you write it again for every form, and it is easy to forget something.

## With `useActionState`

```tsx
import { useActionState } from "react";

async function sendOrder(drink: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  if (drink === "Cola") throw new Error("We have no cola");
}

async function orderAction(_previous: string, data: FormData): Promise<string> {
  const drink = String(data.get("drink"));
  try {
    await sendOrder(drink);
    return `${drink} is on its way`;
  } catch (error) {
    return error instanceof Error ? error.message : "Something went wrong";
  }
}

export default function App() {
  const [message, action, isSending] = useActionState(orderAction, "");

  return (
    <form action={action}>
      <label htmlFor="drink">Drink</label>
      <input id="drink" name="drink" required />
      <button disabled={isSending}>{isSending ? "Sending…" : "Order"}</button>
      <p role="status">{message}</p>
    </form>
  );
}
```

What is different?

- The form has **`action={action}`** and no longer `onSubmit`. You do not need `preventDefault`, and React gives you the `FormData` directly.
- **`orderAction`** does the work. What it gives back becomes the new state. It gets the previous state as its first value. We do not need it here, so its name begins with `_`.
- **`useActionState`** gives you three things: the state, the action for the form, and whether it is running at the moment.

After the action, React **empties the form** by itself. If you want to keep the text after an error, give it back in the state and use it as `defaultValue`:

```tsx
import { useActionState } from "react";

type State = { error: string | null; code: string };

async function checkCode(_previous: State, data: FormData): Promise<State> {
  const code = String(data.get("code"));
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (code !== "COFFEE") return { error: "We do not know this code", code };
  return { error: null, code: "" };
}

export default function App() {
  const [state, action, isChecking] = useActionState(checkCode, { error: null, code: "" });

  return (
    <form action={action}>
      <label htmlFor="code">Voucher code</label>
      <input id="code" name="code" defaultValue={state.code} aria-describedby="error" required />
      <button disabled={isChecking}>Check</button>
      <p id="error" role="status">{state.error}</p>
    </form>
  );
}
```

## A button that knows its form

If you have many forms, you want **one** send button for all of them. With `useFormStatus`, it finds out by itself whether its form is being sent:

```tsx
import { useFormStatus } from "react-dom";

function SendButton({ children }: { children: string }) {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Please wait…" : children}</button>;
}

export default function App() {
  async function save() {
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  return (
    <form action={save}>
      <input name="name" aria-label="Name" />
      <SendButton>Save</SendButton>
    </form>
  );
}
```

Two things are important: the import comes from **`react-dom`**, and the button must be its **own component inside** the form.

## Showing the result before it is there

In a chat, your message appears **at once**, although it has not arrived at the server yet. This is called *optimistic*: we hope for the best. If something goes wrong, it disappears again.

```tsx
import { useOptimistic, useState } from "react";

async function saveComment(text: string): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return text;
}

export default function App() {
  const [comments, setComments] = useState<string[]>(["Great coffee!"]);
  const [shown, addShown] = useOptimistic(comments, (current, text: string) => [...current, `${text} (sending…)`]);

  async function send(data: FormData) {
    const text = String(data.get("text"));
    addShown(text);
    const saved = await saveComment(text);
    setComments((current) => [...current, saved]);
  }

  return (
    <>
      <ul>
        {shown.map((comment, index) => (
          <li key={index}>{comment}</li>
        ))}
      </ul>
      <form action={send}>
        <input name="text" aria-label="Comment" required />
        <button>Send</button>
      </form>
    </>
  );
}
```

`shown` is the list **with** the hopeful entry. As soon as the action has finished, React takes the real list again.

Use this for small things that nearly always work, such as a like. For a payment, tell the truth: "Please wait".

(Here the position is allowed as a `key`, because comments are only added at the end.)

## Which way should I take?

| Situation | Way |
| --- | --- |
| Something reacts while people type | Controlled fields with `useState` |
| Send, wait, show the result | `action` with `useActionState` |
| Long forms with many rules | A library such as React Hook Form |

In Next.js, you will meet actions again. There, the function can run directly **on the server**.

And as always: check everything on the server again. Everybody can send a form without your page.

## Common mistakes

- **`useFormStatus` in the same component as the `<form>`.** It then finds no form. Make a component of its own.
- **Being surprised that the form is empty** after an error. Give the values back.
- **Only throwing errors in the action.** Give a message back, so that you can show it.

## Check yourself

1. Which three things does `useActionState` give you?
2. Why do you not need `preventDefault` with `action`?
3. What does "optimistic" mean?
4. `useFormStatus` always says `pending: false`. What is probably wrong?

## Answers

1. The state, the action for the form, and whether it is running.
2. React handles the form itself, and the page is not loaded again.
3. You show the result at once, and hope that it works.
4. It is in the same component as the form, and not in its own component inside.
