---
title: Redux Toolkit
reviewed: 2026-12-30
reviewEveryMonths: 6
---

**Redux** is a library that keeps the shared data of your app in **one place outside of your components**. Every component can read from it, and all changes follow the same clear path. It is older than most React tools, and you will meet it in many companies.

Today, people use it through **Redux Toolkit** (RTK). This is the official, modern way, and it is much shorter than the old one.

You should know *Reducers* and *Context* before you read this. Then most of it will look familiar.

## Think of a warehouse with an office

A big shop has a central **warehouse**. Nobody walks in and takes something. You hand in a **slip** at the office: "Two boxes of coffee came in." The **office** changes the stock and writes everything into a book. Every branch can ask at any time: "How much coffee do we have?"

| In the story | In Redux |
| --- | --- |
| The warehouse | The **store** |
| The slip | The **action** |
| The office that knows the rules | The **reducer** |
| One department, such as "Drinks" | A **slice** |
| Handing in the slip | **dispatch** |
| Asking for the stock | **useSelector** |

## Do I need it?

Often you do **not**. Ask yourself:

- Does the data come from a **server**? Then TanStack Query or RTK Query (below) is better.
- Do only two or three components need it? Then lift the state up.
- Does it rarely change, such as the language? Then context is enough.

Redux is worth it if **a lot of shared data changes often**, many people work on the app, and you want to see exactly **what changed, when and why**.

## Setting it up

```bash
npm install @reduxjs/toolkit react-redux
```

We build the cart of the coffee shop. There are four small steps.

### Step 1: a slice

A slice is one department: its data and its rules.

```ts
// src/cartSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type Item = { id: string; name: string; cents: number; count: number };
type CartState = { items: Item[] };

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    itemAdded(state, action: PayloadAction<{ id: string; name: string; cents: number }>) {
      const item = state.items.find((other) => other.id === action.payload.id);
      if (item) {
        item.count++;
      } else {
        state.items.push({ ...action.payload, count: 1 });
      }
    },
    itemRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    cartCleared(state) {
      state.items = [];
    },
  },
});

export const { itemAdded, itemRemoved, cartCleared } = cartSlice.actions;
export default cartSlice.reducer;
```

- **`name`** is the name of the department.
- **`reducers`** are the rules. Each one gets the state and the slip.
- **`action.payload`** is what stands on the slip, for example which drink. `PayloadAction<string>` says that it is a text.
- **`cartSlice.actions`**: Redux Toolkit makes a function for each rule. `itemAdded(...)` fills in the slip for you.

**Wait, `push` and `count++`?** You have learned never to change the state directly! Here it is allowed, but **only inside `createSlice`**. Redux Toolkit uses a small helper called **Immer**. It gives you a copy to play with, watches what you change, and makes a new state from it. The real state is never touched.

### Step 2: the store

```ts
// src/store.ts
import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import cartReducer from "./cartSlice.ts";

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

There is only **one** store for the whole app. If you add a second slice later, for example for the guests, it gets one more line under `reducer`.

The four lines at the bottom are for TypeScript. You write them once and never think about them again. They make two hooks that know exactly what is in your store. **Always use these two**, and not `useDispatch` and `useSelector` directly.

### Step 3: connect it with React

```tsx
// src/App.tsx
import { Provider } from "react-redux";
import CartPage from "./CartPage.tsx";
import { store } from "./store.ts";

export default function App() {
  return (
    <Provider store={store}>
      <CartPage />
    </Provider>
  );
}
```

### Step 4: use it

```tsx
// src/CartPage.tsx
import { cartCleared, itemAdded, itemRemoved } from "./cartSlice.ts";
import { useAppDispatch, useAppSelector } from "./store.ts";

const drinks = [
  { id: "latte", name: "Latte", cents: 350 },
  { id: "tea", name: "Tea", cents: 250 },
];

function CartInfo() {
  const count = useAppSelector((state) => state.cart.items.reduce((sum, item) => sum + item.count, 0));
  return <p>In the cart: {count}</p>;
}

export default function CartPage() {
  const items = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();

  return (
    <>
      <CartInfo />
      {drinks.map((drink) => (
        <button key={drink.id} onClick={() => dispatch(itemAdded(drink))}>
          Add {drink.name}
        </button>
      ))}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.count} x {item.name} <button onClick={() => dispatch(itemRemoved(item.id))}>Remove</button>
          </li>
        ))}
      </ul>
      <button onClick={() => dispatch(cartCleared())}>Empty the cart</button>
    </>
  );
}
```

- **`useAppSelector`** asks for something: "From the whole store, give me this part." The component runs again **only if this part has changed**. This is the big advantage over context, where all listeners run again.
- **`dispatch(itemAdded(drink))`** hands in the slip.

`CartInfo` gets no props at all. It could stand anywhere in your app.

## The path is always the same

```text
click --> dispatch(itemAdded(...)) --> reducer --> new state in the store
  ^                                                        |
  +------------ the components that need it <--------------+
```

There is no other way to change something. In a big app, this is worth a lot: if the cart is wrong, you only have to look at the slice.

### The time machine

Install the browser extension **Redux DevTools**. It shows every action in a list, with the state before and after it. You can even go back in time. Redux Toolkit switches it on for you. Many people love Redux for this tool alone.

## A trap with selectors

A selector should **pick** something, and not build something new each time:

```tsx
// src/ExpensiveDrinks.tsx
import { useAppSelector } from "./store.ts";

export function ExpensiveDrinks() {
  // Not good: filter makes a new list with every call
  const items = useAppSelector((state) => state.cart.items.filter((item) => item.cents > 300));
  return <p>{items.length}</p>;
}
```

`filter` gives back a **new** list every time, even if nothing has changed. Redux thinks: "That is different!", and the component runs too often. You also get a warning in the Console.

It is better to pick the list and calculate in the component:

```tsx
// src/ExpensiveDrinksFixed.tsx
import { useAppSelector } from "./store.ts";

export function ExpensiveDrinksFixed() {
  const items = useAppSelector((state) => state.cart.items);
  const expensive = items.filter((item) => item.cents > 300);
  return <p>{expensive.length}</p>;
}
```

A number or a text is no problem, as in `CartInfo`. For slow calculations, there is `createSelector`, which remembers the result.

## Loading data: RTK Query

Redux Toolkit has its own tool for data from a server. It does the same job as TanStack Query:

```ts
// src/userApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type User = { id: number; name: string };

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({ baseUrl: "https://jsonplaceholder.typicode.com/" }),
  endpoints: (build) => ({
    getUser: build.query<User, number>({
      query: (id) => `users/${id}`,
    }),
  }),
});

export const { useGetUserQuery } = userApi;
```

`build.query<User, number>` means: "a `User` comes out, and a number goes in". From the name `getUser`, RTK Query makes the hook `useGetUserQuery` by itself.

The store has to know about it:

```ts
// src/apiStore.ts
import { configureStore } from "@reduxjs/toolkit";
import { userApi } from "./userApi.ts";

export const apiStore = configureStore({
  reducer: {
    [userApi.reducerPath]: userApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(userApi.middleware),
});
```

And then you use it like this:

```tsx
// src/ProfileApp.tsx
import { Provider } from "react-redux";
import { apiStore } from "./apiStore.ts";
import { useGetUserQuery } from "./userApi.ts";

function Profile({ id }: { id: number }) {
  const { data, isLoading, isError } = useGetUserQuery(id);

  if (isLoading) return <p>Loading…</p>;
  if (isError || !data) return <p>That did not work</p>;
  return <p>{data.name}</p>;
}

export default function ProfileApp() {
  return (
    <Provider store={apiStore}>
      <Profile id={1} />
    </Provider>
  );
}
```

**RTK Query or TanStack Query?** If your app uses Redux anyway, take RTK Query. If not, TanStack Query is simpler, because it needs no store.

## How do I recognise old Redux?

In older projects, you will see code like this:

```js
const ADD_ITEM = "ADD_ITEM";

function addItem(item) {
  return { type: ADD_ITEM, payload: item };
}

function cartReducer(state = { items: [] }, action) {
  switch (action.type) {
    case ADD_ITEM:
      return { ...state, items: [...state.items, action.payload] };
    default:
      return state;
  }
}
```

| Old | Today |
| --- | --- |
| `createStore(...)` | `configureStore(...)` |
| Constants and functions for each action | `createSlice` makes them |
| `switch` and copies with `...` | Short rules with Immer |
| `connect(mapStateToProps)(Component)` | `useAppSelector` and `useAppDispatch` |

The idea is the same in both. If you understand slices, you can read the old code too. Do not write new code in this way.

## What does not belong into the store?

- **The text of a form field** while somebody types. `useState` is enough.
- **"Is this menu open?"** This is the business of one component.
- **Things that you can calculate,** such as the total.
- **Functions, promises, elements of the page.** Only simple data that could also be stored as JSON.

## Common mistakes

- **Redux for everything.** Local things stay local.
- **`push` outside of `createSlice`.** Immer helps you only there.
- **Forgetting `dispatch`.** `itemAdded(drink)` alone only fills in the slip. Nobody hands it in.
- **Forgetting the `<Provider>`.** Then you get the message "could not find react-redux context value".
- **A selector that builds a new list.**

## Check yourself

1. What is the difference between an action and a reducer?
2. Why may you write `state.items.push(...)` inside `createSlice`?
3. You click, but nothing happens. Your code says `onClick={() => itemAdded(drink)}`. What is missing?
4. What is the advantage of `useAppSelector` over context?

## Answers

1. The action says what happened. The reducer knows the rules and makes the new state from it.
2. Immer gives you a copy to change and makes a new state from it. The real one stays as it was.
3. `dispatch`. Write `onClick={() => dispatch(itemAdded(drink))}`.
4. The component runs again only if the part that it asked for has changed.
