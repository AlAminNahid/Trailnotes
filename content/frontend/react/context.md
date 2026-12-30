---
title: 'Context: data for everyone'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The name of the logged-in guest is needed at the top in the header, in the cart and in the form. Do you have to pass it down through every component? With **context**, you do not.

## Think of an announcement at the station

At a station, the news about a delay is not passed from one person to the next. It comes from the **loudspeaker**, and everybody who wants to can hear it. Context is this loudspeaker: one component speaks, and all below it can listen.

## The problem: passing it through

```tsx
function Page({ guest }: { guest: string }) {
  return <Header guest={guest} />;
}

function Header({ guest }: { guest: string }) {
  return <UserMenu guest={guest} />;
}

function UserMenu({ guest }: { guest: string }) {
  return <p>Hello, {guest}</p>;
}

export default function App() {
  return <Page guest="Mina" />;
}
```

`Page` and `Header` do not need the name at all. They only carry it. With three levels this is fine, but with eight it becomes tiring. This is called **prop drilling**.

## The solution in three steps

```tsx
import { createContext, use } from "react";

// 1. Set up the loudspeaker
const GuestContext = createContext("Guest");

function UserMenu() {
  // 3. Listen
  const guest = use(GuestContext);
  return <p>Hello, {guest}</p>;
}

function Header() {
  return <UserMenu />;
}

export default function App() {
  return (
    // 2. Speak
    <GuestContext value="Mina">
      <Header />
    </GuestContext>
  );
}
```

1. **`createContext("Guest")`** sets it up. `"Guest"` is the value if nobody speaks.
2. **`<GuestContext value="Mina">`** speaks. Everything inside can hear it.
3. **`use(GuestContext)`** listens.

`Header` does not even know that the name passes by.

In older code, you will see `<GuestContext.Provider value=...>` and `useContext(GuestContext)`. They do the same.

## With state: a cart for the whole app

The loudspeaker can also send something that changes. Here is a pattern that you will see in many projects. The context, the state and a hook live together in one file:

```tsx
import { createContext, use, useState } from "react";
import type { ReactNode } from "react";

type Cart = {
  count: number;
  add: () => void;
};

const CartContext = createContext<Cart | null>(null);

function CartProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const add = () => setCount((current) => current + 1);

  return <CartContext value={{ count, add }}>{children}</CartContext>;
}

function useCart(): Cart {
  const cart = use(CartContext);
  if (cart === null) throw new Error("useCart must be used inside <CartProvider>");
  return cart;
}

function CartInfo() {
  const { count } = useCart();
  return <p>In the cart: {count}</p>;
}

function AddButton() {
  const { add } = useCart();
  return <button onClick={add}>Add</button>;
}

export default function App() {
  return (
    <CartProvider>
      <CartInfo />
      <AddButton />
    </CartProvider>
  );
}
```

- **`CartProvider`** holds the state and speaks. What stands inside comes in as `children`.
- **`useCart`** listens, and it checks whether somebody is speaking at all. If you forget the provider, you get a clear message and not a strange mistake.
- `CartInfo` and `AddButton` do not know each other, and still they use the same cart.

## Do you really need context?

Context is comfortable, so people take it too often. Try these first:

1. **Pass props.** Two or three levels are normal. And you see where the data comes from.
2. **Use `children`.** Often you can put the component together further up:

```tsx
import type { ReactNode } from "react";

function Page({ header }: { header: ReactNode }) {
  return <div>{header}</div>;
}

export default function App() {
  const guest = "Mina";
  return <Page header={<p>Hello, {guest}</p>} />;
}
```

`Page` does not have to know anything about the guest.

**Context is good for things that many need everywhere:** the logged-in person, the language, light or dark, the cart.

It is **not good** for things that change very often, such as every letter in a text field. If the value changes, **all** listeners run again.

## Libraries for state

If a lot of data changes all over the app, many projects use a small library, such as **Redux Toolkit** or **Zustand**. With them, a component can listen to only one part. The next two notes show you both, and when you need them.

And remember: data **from a server** belongs into a tool such as TanStack Query, and not into context.

## Common mistakes

- **Everything in one giant context.** Make several small ones: one for the guest, one for the cart.
- **Forgetting the provider.** Then you get the value from `createContext`.
- **Context for only two levels.** Props are clearer.

## Check yourself

1. What is prop drilling?
2. Which three steps does context need?
3. Why does `useCart` throw an error if the value is `null`?
4. Does the text of a search field belong into context?

## Answers

1. Passing a prop through many components that do not need it themselves.
2. Set it up with `createContext`, speak with `<MyContext value={...}>`, and listen with `use(MyContext)`.
3. So that you see at once that the provider was forgotten.
4. No. It changes with every letter, and usually only one part of the page needs it.
