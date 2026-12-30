---
title: Loading data
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Now we bring together what you know about `fetch` and about effects. Loading data looks simple, but there are three traps. You should know them, even if you use a library later.

## Think of ordering at a busy counter

You order a tea. Then you change your mind and order a coffee. If the tea arrives **after** the coffee, you do not want it any more. A good waiter knows: only the **last** order counts.

## The three states again

At every moment, exactly one of these is true: **loading**, **error** or **finished**. You know this from the book search.

## Loading with an effect

```tsx
import { useEffect, useState } from "react";

type User = { id: number; name: string; email: string };

type Result = { id: number; user: User } | { id: number; error: string };

async function fetchUser(id: number, signal: AbortSignal): Promise<User> {
  const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, { signal });
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);
  return response.json();
}

function Profile({ id }: { id: number }) {
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchUser(id, controller.signal)
      .then((user) => setResult({ id, user }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ id, error: "That did not work" });
      });

    return () => controller.abort();
  }, [id]);

  if (result === null || result.id !== id) return <p>Loading…</p>;
  if ("error" in result) return <p>{result.error}</p>;
  return <p>{result.user.name}, {result.user.email}</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <>
      <button onClick={() => setId(id + 1)}>Next guest</button>
      <Profile id={id} />
    </>
  );
}
```

Go through it slowly:

1. The effect depends on `[id]`. A new `id` means: load again.
2. The answer is stored **together with the `id`** to which it belongs.
3. The **cleaning function** cancels the old request. So an old answer can never replace a newer one.
4. "Loading" is not a state of its own. It **follows**: we have no result yet, or the one that we have belongs to somebody else.

### The three traps

| Trap | Solution |
| --- | --- |
| The wrong answer arrives last | Cancel the old request in the cleaning function |
| `response.ok` was not checked | Throw an error |
| The visitor sees nothing while loading | Show "Loading…" |

And why is there no `async` on the effect? An `async` function always gives back a promise. But React expects a cleaning function. So we call an `async` function **inside**, or we use `.then`.

## This is a lot of code!

Yes. And there is still more missing: remembering the answer so that it is not loaded again, trying again after an error, and loading fresh data when the visitor comes back. If you write all this yourself for every page, you will have a lot of work and many mistakes.

So in real projects, people take one of these ways:

- **A framework** such as Next.js. It loads the data on the server, before the page is shown.
- **A library** such as **TanStack Query**. It does all of this in the browser.

## With TanStack Query

```bash
npm install @tanstack/react-query
```

Once, around your whole app:

```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
);
```

And then in every component:

```tsx
import { useQuery } from "@tanstack/react-query";

function Profile({ id }: { id: number }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["user", id],
    queryFn: ({ signal }) => fetchUser(id, signal),
  });

  if (isPending) return <p>Loading…</p>;
  if (isError) return <p>That did not work</p>;
  return <p>{data.name}</p>;
}
```

- **`queryKey`** is the name of the data. If it changes, it is loaded again. If two components use the same name, it is loaded only **once**.
- **`queryFn`** says how to get it. `fetchUser` is our function from above.

Everything else, such as remembering, cancelling and trying again, happens by itself.

## When should I use what?

| Situation | Way |
| --- | --- |
| You are learning, or it is one tiny request | An effect |
| A React app with several pages of data | TanStack Query |
| A new, complete website | A framework such as Next.js |

It is good that you have written it by hand once. Now you know what the library does for you.

## Common mistakes

- **No cancelling.** The wrong answer appears sometimes, and you cannot explain why.
- **`fetch` directly in the component body.** It runs with every render. In the worst case, it never stops.
- **Showing only the good case.**
- **Foreign data without a check.** The type `User` is only a wish, as you know from the TypeScript notes.

## Check yourself

1. Why does the effect cancel the request in the cleaning function?
2. Why must `fetch` not stand directly in the component?
3. How do we know in the example that something is still loading?
4. Name two things that TanStack Query does for you.

## Answers

1. So that an old answer does not replace a newer one, and nothing arrives when the component is gone.
2. The component runs again with every change, and so it would send a new request each time.
3. There is no result yet, or its `id` is not the one that we want.
4. For example, it remembers answers, tries again after an error, cancels old requests, and loads the same data only once.
