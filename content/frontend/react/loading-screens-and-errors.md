---
title: Suspense and error boundaries
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Two things happen in every app: something is not there yet, and something breaks. React has a safety net for each.

## Think of a theatre

If the stage is not ready, the **curtain** stays closed, and people hear music. This is `Suspense`. If an actor falls ill, there is a **replacement**, so the evening does not have to be cancelled. This is an **error boundary**.

## `Suspense`: show something while we wait

Your app gets bigger and bigger, and the visitor has to load everything, even the page with statistics that only the owner opens. With `lazy`, you load a component only **when it is needed**:

```tsx
// src/Statistics.tsx
export default function Statistics() {
  return <p>184 cups were sold today.</p>;
}
```

```tsx
// src/App.tsx
import { lazy, Suspense, useState } from "react";

const Statistics = lazy(() => import("./Statistics.tsx"));

export default function App() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <>
      <button onClick={() => setIsVisible(true)}>Show the statistics</button>
      {isVisible && (
        <Suspense fallback={<p>Loading…</p>}>
          <Statistics />
        </Suspense>
      )}
    </>
  );
}
```

- **`lazy(() => import(...))`** says: "Fetch this file only when somebody wants to see it."
- **`<Suspense fallback={...}>`** is the curtain. As long as something inside is not ready, the `fallback` is shown.

This is good for whole pages and for heavy things such as maps and charts. Do not do it for every small button.

### Waiting for data with `use`

`Suspense` can also wait for a promise. The function `use` reads it:

```tsx
import { Suspense, use } from "react";

async function loadDrinkOfTheDay(): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return "Pumpkin latte";
}

const drinkPromise = loadDrinkOfTheDay();

function DrinkOfTheDay({ promise }: { promise: Promise<string> }) {
  const drink = use(promise);
  return <p>Drink of the day: {drink}</p>;
}

export default function App() {
  return (
    <Suspense fallback={<p>One moment…</p>}>
      <DrinkOfTheDay promise={drinkPromise} />
    </Suspense>
  );
}
```

`DrinkOfTheDay` has no "loading" state at all. It acts as if the data were already there. The curtain does the rest.

**Important:** the promise must **not** be created inside the component. Otherwise there is a new one in every run, and the waiting never ends. Usually, a framework or a library creates it for you. In Next.js, you will see this pattern all the time.

## Error boundaries: if something breaks

What happens if a component throws an error while React runs it?

> The **whole app** disappears. The visitor sees a white page.

One small broken part, and everything is gone. An error boundary limits the damage. This is the only place where you still need a class today:

```tsx
import { Component, useState } from "react";
import type { ReactNode } from "react";

type Props = { fallback: ReactNode; children: ReactNode };

class ErrorBoundary extends Component<Props, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.log("Report this to the developers:", error);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function Weather({ isBroken }: { isBroken: boolean }) {
  if (isBroken) throw new Error("No weather today");
  return <p>Sunny, 21 degrees</p>;
}

export default function App() {
  const [isBroken, setIsBroken] = useState(false);

  return (
    <>
      <h1>Bean &amp; Cup</h1>
      <ErrorBoundary fallback={<p>The weather is not available.</p>}>
        <Weather isBroken={isBroken} />
      </ErrorBoundary>
      <button onClick={() => setIsBroken(true)}>Break the weather</button>
    </>
  );
}
```

If the weather breaks, only this small part shows the replacement text. The rest of the page goes on.

You do not have to write this class yourself. The small package **`react-error-boundary`** has a ready one, with a "Try again" function.

### What does it not catch?

An error boundary helps only with errors **while React draws the page**. It does not catch:

- errors in event functions, such as a click,
- errors in `setTimeout` or in promises outside of React.

For these, you still use `try` and `catch`.

## Both together

You often see the two around the same part:

```tsx
import { Component, Suspense } from "react";
import type { ReactNode } from "react";

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? <p>That did not work.</p> : this.props.children;
  }
}

function Reviews() {
  return <p>"The best latte in town."</p>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<p>Loading the reviews…</p>}>
        <Reviews />
      </Suspense>
    </ErrorBoundary>
  );
}
```

So each part of the page has its three faces: loading, error, finished. And `Reviews` itself only describes the good case.

## Where should I put them?

- **One** error boundary around the whole app, as the last net.
- **More** around parts that may fail without disturbing the rest: reviews, a map, advertising.
- `Suspense` around parts that may appear **together**. If you have ten spinners on a page, it looks restless.

## Common mistakes

- **No error boundary at all.** One mistake, and the page is white.
- **Creating the promise in the component** and reading it with `use`.
- **`lazy` inside a component.** It belongs at the top of the file.
- **Catching the error and telling nobody.** Send it to a service such as Sentry, or at least write it to the log.

## Check yourself

1. What does the visitor see without an error boundary if a component breaks?
2. When does `Suspense` show the `fallback`?
3. Does an error boundary catch a mistake in `onClick`?
4. What is `lazy` good for?

## Answers

1. A white page. The whole app disappears.
2. As long as something inside is not ready.
3. No. Use `try` and `catch` there.
4. It loads a component only when it is needed, so the start is faster.
