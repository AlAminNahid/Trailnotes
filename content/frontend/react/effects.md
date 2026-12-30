---
title: 'Effects: connecting to the outside world'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Your components calculate a picture. But sometimes they must reach something **outside of React**: the title of the browser tab, a timer, a map, a connection to a server. For this there is `useEffect`.

## Think of a room with a radio

You come into a room and switch on the **radio**. When you leave, you switch it **off** again. If you forget this, it plays all night, and when you come back, you switch on a second one.

An effect is the same: **switch something on when the component appears, and switch it off when it goes.**

## The first effect

```tsx
import { useEffect, useState } from "react";

export default function App() {
  const [cups, setCups] = useState(0);

  useEffect(() => {
    document.title = `${cups} cups`;
  }, [cups]);

  return <button onClick={() => setCups(cups + 1)}>Cups: {cups}</button>;
}
```

The title of the tab does not belong to React. So we change it in an effect:

- **The function** says what should happen. React runs it **after** the page has been updated.
- **`[cups]`** is the list of dependencies: "Do it again only if `cups` has changed."

## The list at the end

| You write | When does it run? |
| --- | --- |
| `[cups]` | At the beginning, and when `cups` changes |
| `[]` | Only at the beginning |
| nothing | After **every** run. You nearly never want this |

**The rule:** everything from your component that you use in the effect belongs into the list. Do not leave something out because the effect runs "too often". Then the effect works with old values. The linter (`npm run lint`) reminds you, and it is nearly always right.

## Cleaning up

Now the radio. A clock that counts the seconds:

```tsx
import { useEffect, useState } from "react";

function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);

    return () => clearInterval(id);
  }, []);

  return <p>Your coffee has been waiting for {seconds} seconds</p>;
}

export default function App() {
  const [isVisible, setIsVisible] = useState(true);
  return (
    <>
      <button onClick={() => setIsVisible(!isVisible)}>Show or hide</button>
      {isVisible && <Timer />}
    </>
  );
}
```

The effect **gives back a function**. This is the cleaning service. React calls it:

- when the component disappears,
- and before the effect runs again.

Without `clearInterval`, the clock would go on in the background for ever, and each time you show it, one more is added.

### What needs cleaning up?

| Switched on | Switched off |
| --- | --- |
| `setInterval`, `setTimeout` | `clearInterval`, `clearTimeout` |
| `addEventListener` | `removeEventListener` |
| A connection is opened | It is closed |
| `fetch` | It is cancelled with `AbortController` |

## Why does my effect run twice?

While you develop, `StrictMode` does this on purpose: switch on, switch off, switch on. It tests whether you clean up properly. If something is wrong afterwards, for example because two clocks are running, then the cleaning is missing. In the finished app, it runs only once.

So the right question is not "How do I make it run only once?", but "**What have I forgotten to clean up?**"

## Another example: is there internet?

```tsx
import { useEffect, useState } from "react";

export default function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);

    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return <p>{isOnline ? "You are online" : "No internet"}</p>;
}
```

You will often see this shape: **sign up, react, sign off.**

## An endless loop

```tsx
import { useEffect, useState } from "react";

function Broken() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(count + 1); // do not do this!
  }, [count]);

  return <p>{count}</p>;
}
```

The effect changes `count`. So `count` is new, and the effect runs again, and so on without end. React stops at some point with the message "Maximum update depth exceeded".

If an effect sets a state that it also watches, something is wrong. Often you do not need the effect at all. The next note is about exactly this.

## Common mistakes

- **Forgetting the list** at the end.
- **Leaving something out of the list** to silence the linter.
- **No cleaning up** for timers and listeners.
- **`async` directly on the effect.** `useEffect(async () => ...)` does not work, because the effect may give back only a cleaning function. How to do it right, you will learn in *Loading data*.

## Check yourself

1. What is an effect for?
2. When does an effect with `[userId]` run?
3. What does the function do that the effect gives back?
4. Your effect runs twice while you develop. What do you check?

## Answers

1. For connecting to something outside of React, such as a timer, the tab title or a server.
2. At the beginning, and each time when `userId` has changed.
3. It cleans up: when the component disappears, and before the effect runs again.
4. Whether I clean up everything that I switch on.
