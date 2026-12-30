---
title: Several pages with React Router
reviewed: 2026-12-30
reviewEveryMonths: 6
---

A real app has several pages: the menu, one page for each drink, the cart. Each should have its **own address**, so that you can save it, share it and go back. For this you need a **router**.

React itself has no router. We use **React Router**, the best-known one. (If you use Next.js later, a router is already included.)

## Think of a hotel lift

You are always in the same building, but you press "3", and the door opens on the third floor. A router looks at the address and opens the right "floor". The page is **not** loaded again. Only the content changes, and that is why it is so quick.

## Setting it up

```bash
npm install react-router
```

In `main.tsx`, you put the router around your app:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
```

## Which address shows what?

```tsx
import { Route, Routes } from "react-router";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/drinks" element={<DrinksPage />} />
      <Route path="/drinks/:id" element={<DrinkPage />} />
      <Route path="*" element={<p>This page does not exist.</p>} />
    </Routes>
  );
}
```

- Each `Route` connects an address with a component.
- **`:id`** is a placeholder. `/drinks/latte` and `/drinks/tea` both show `DrinkPage`.
- **`*`** catches everything that fits nowhere.

## Links

```tsx
import { Link, NavLink } from "react-router";

function Navigation() {
  return (
    <nav aria-label="Main">
      <NavLink to="/" className={({ isActive }) => (isActive ? "font-bold" : "")}>
        Home
      </NavLink>
      <NavLink to="/drinks" className={({ isActive }) => (isActive ? "font-bold" : "")}>
        Drinks
      </NavLink>
      <Link to="/drinks/latte">Drink of the day</Link>
    </nav>
  );
}
```

**Use `<Link>` and not `<a href>`** for links inside your app. With `<a>`, the browser loads the whole page again, and all your state is gone. For other websites, `<a>` is right.

`NavLink` also knows whether its page is open at the moment. It then sets `aria-current="page"` by itself, so screen readers know it too.

## Reading the placeholder

```tsx
import { useParams } from "react-router";

function DrinkPage() {
  const { id } = useParams();
  const drink = drinks.find((item) => item.id === id);

  if (!drink) return <p>We do not have this drink.</p>;
  return <h1>{drink.name}</h1>;
}
```

`useParams` gives you what stands in the address. Always think of the case that somebody types nonsense there.

## A frame for all pages

Header and footer should be visible on every page. For this, routes can be put into each other:

```tsx
import { Outlet, Route, Routes } from "react-router";

function Layout() {
  return (
    <>
      <Navigation />
      <main>
        <Outlet />
      </main>
      <footer>Bean &amp; Cup</footer>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="drinks" element={<DrinksPage />} />
        <Route path="drinks/:id" element={<DrinkPage />} />
      </Route>
    </Routes>
  );
}
```

`<Outlet />` is the hole in the frame. The page that fits comes in there. `index` is the page for `/` itself.

## State in the address

A search word or a filter fits well into the address: `/drinks?search=tea`. Then people can share exactly this view, and the back button works.

```tsx
import { useSearchParams } from "react-router";

function DrinksPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";

  return (
    <input
      aria-label="Search"
      value={search}
      onChange={(event) => setParams({ search: event.target.value }, { replace: true })}
    />
  );
}
```

It works like `useState`, but the memory is the address. `replace: true` means: "do not make a new step for the back button with each letter".

Ask yourself: **should somebody see the same thing if I send them this link?** If yes, it belongs into the address.

## Going somewhere from the code

After an order, you want to go to the thank-you page:

```tsx
import { useNavigate } from "react-router";

function OrderButton() {
  const navigate = useNavigate();

  function order() {
    // send the order here
    navigate("/thank-you");
  }

  return <button onClick={order}>Order</button>;
}
```

For a normal link, use `<Link>` and not `navigate`. Only a real link can be opened in a new tab.

## Two things people forget

- **The title of the tab.** Each page should have its own. Since React 19, you can simply write `<title>Latte | Bean & Cup</title>` anywhere in your component, and React puts it into the `<head>`.
- **The server.** If somebody opens `/drinks/latte` directly, your server looks for a file with this name and finds none. It must always send `index.html`. Hosting services call this setting "SPA fallback" or "rewrites".

## Common mistakes

- **`<a href>` inside the app.** Everything is loaded again.
- **No page for unknown addresses.**
- **A filter only in the state.** After a reload, it is gone.
- **Old tutorials.** You will often see `react-router-dom` there. Today the package is called `react-router`.

## Check yourself

1. Why do you use `<Link>` and not `<a>`?
2. What does the colon in `/drinks/:id` mean?
3. What does `<Outlet />` do?
4. Where does a search word belong if people should be able to share the page?

## Answers

1. The page is not loaded again, and the state is kept.
2. It is a placeholder. You read its value with `useParams`.
3. It is the place in the frame where the fitting page is shown.
4. Into the address, with `useSearchParams`.
