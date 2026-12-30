---
title: 'Refs: reaching an element'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Nearly always, React takes care of the page. But sometimes you have to touch an element yourself: put the cursor into a field, scroll somewhere, or start a video. For this there is `useRef`.

## Think of a phone number

Most of the time, you send your team a plan, and they do their work. But sometimes you need to call one certain person: "Mina, please come to the front!" A **ref** is the phone number of one element.

## Putting the cursor into a field

```tsx
import { useRef } from "react";

export default function App() {
  const field = useRef<HTMLInputElement>(null);

  return (
    <>
      <input ref={field} aria-label="Search" />
      <button onClick={() => field.current?.focus()}>Start searching</button>
    </>
  );
}
```

1. `useRef<HTMLInputElement>(null)` makes an empty contact card.
2. `ref={field}` tells React: "Write the number of this element on it."
3. `field.current` is the real element. With `focus()`, the cursor jumps into it.

Why the `?.`? Before the page is there, the card is still empty (`null`). TypeScript reminds you of this.

## What are refs good for?

- `element.focus()`: move the focus
- `element.scrollIntoView()`: scroll to something
- `video.play()` and `video.pause()`
- `dialog.showModal()`: open a window
- giving an element to a foreign library, for example for a map

A window with `<dialog>` is a very useful example:

```tsx
import { useRef } from "react";

export default function App() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button onClick={() => dialog.current?.showModal()}>Delete the order</button>
      <dialog ref={dialog} aria-labelledby="question">
        <h2 id="question">Do you really want to delete it?</h2>
        <form method="dialog">
          <button>Cancel</button> <button>Delete</button>
        </form>
      </dialog>
    </>
  );
}
```

**What are they not good for?** Do not change text or colours with a ref. That is React's job. If both of you work on the same thing, there will be a mess.

## A ref through your own component

You have your own component `TextField` and want to reach the real `<input>` inside. Since React 19, `ref` is a normal prop:

```tsx
import { useRef } from "react";
import type { ComponentProps } from "react";

function TextField({ label, id, ...rest }: ComponentProps<"input"> & { label: string }) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} {...rest} />
    </>
  );
}

export default function App() {
  const field = useRef<HTMLInputElement>(null);
  return (
    <>
      <TextField label="Name" id="name" ref={field} />
      <button onClick={() => field.current?.select()}>Select everything</button>
    </>
  );
}
```

`ref` arrives in `rest` and is passed on. In older code, you will see `forwardRef` for this. You do not need it any more.

## The second use: remembering something quietly

A ref can also hold a normal value. The difference to state:

| | State | Ref |
| --- | --- | --- |
| Changing it draws the page again | **Yes** | No |
| You change it with | `setX(...)` | `ref.current = ...` |
| Is it for things that you **see**? | Yes | No |

This is good for things that the page does not show, such as the number of a timer:

```tsx
import { useRef, useState } from "react";

export default function App() {
  const [seconds, setSeconds] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  function start() {
    clearInterval(timer.current);
    timer.current = setInterval(() => setSeconds((current) => current + 1), 1000);
  }

  function stop() {
    clearInterval(timer.current);
  }

  return (
    <p>
      {seconds} seconds <button onClick={start}>Start</button> <button onClick={stop}>Stop</button>
    </p>
  );
}
```

`stop` must know which timer to stop. But nobody has to see the number of the timer.

(In a real app, you would also stop the timer when the component disappears, with an effect that cleans up.)

## An important rule

**Do not read or write `ref.current` while the component is running,** that is, not directly in the function body. Do it in event functions and in effects. Otherwise, the page can show something old, because React does not notice changes in a ref.

## Common mistakes

- **A ref for something that should be visible.** The page does not change. Take state.
- **Forgetting `.current`.** `field.focus()` does not exist.
- **Too many refs.** If you control everything by phone, you do not need a plan any more. First ask whether state can do it.

## Check yourself

1. How do you put the cursor into a field?
2. What is the difference between state and a ref?
3. You want to change the text of a heading. Ref or state?
4. Why do you write `field.current?.focus()` with a question mark?

## Answers

1. Make a ref, write `ref={field}` on the element, and call `field.current?.focus()`.
2. When a state changes, the page is drawn again. With a ref, it is not.
3. State. The text belongs to the picture that React draws.
4. Before the element is on the page, `current` is `null`.
