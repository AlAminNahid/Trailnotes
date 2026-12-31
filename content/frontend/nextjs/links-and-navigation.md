---
title: Links and navigation
reviewed: 2026-12-30
reviewEveryMonths: 6
---

People move from page to page with links. In Next.js, this feels as quick as in an app, and you have to do almost nothing for it.

## Think of a good waiter

A good waiter sees that you are looking at the dessert menu. Before you order, they have already asked in the kitchen whether there is still cake. When you order, it comes at once. Next.js is such a waiter: it prepares the next page **before** you click.

## `<Link>`

```tsx
// app/page.tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <h1>Bean &amp; Cup</h1>
      <Link href="/menu">See the menu</Link>
    </>
  );
}
```

You use it like `<a>`. But two things happen in the background:

1. **As soon as the link is visible,** Next.js loads the fixed parts of the page behind it. This is called **prefetching**.
2. **When you click,** only the content is exchanged. The frame stays, and the browser does not load everything again.

(While you develop, it does not prefetch. You see it only in the finished version.)

For **other websites**, use a normal `<a href="https://...">`.

## Showing which page is open

The link to the open page should look different. For this you have to know the address, and it is known in the browser. So this component is a **Client Component**. You recognise it by the first line:

```tsx
// components/NavLink.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link href={href} aria-current={isActive ? "page" : undefined} className={isActive ? "font-bold" : ""}>
      {children}
    </Link>
  );
}
```

```tsx
// app/layout.tsx
import NavLink from "@/components/NavLink";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav aria-label="Main">
          <NavLink href="/">Home</NavLink> <NavLink href="/menu">Menu</NavLink>
        </nav>
        {children}
      </body>
    </html>
  );
}
```

```tsx
// app/menu/page.tsx
export default function MenuPage() {
  return <h1>Our menu</h1>;
}
```

`usePathname()` gives you the address, for example `/menu`. `aria-current="page"` tells it to screen readers too.

What `"use client"` means exactly, you will learn in *Server and Client Components*. Notice that only this **small** component is one. The layout stays on the server.

## Going somewhere from the code

After an action, you sometimes want to send the visitor to another page. There are two ways, depending on where you are:

**On the server,** use `redirect`:

```tsx
// app/old-menu/page.tsx
import { redirect } from "next/navigation";

export default function OldMenuPage() {
  redirect("/menu");
}
```

**In the browser,** for example after a click, use `useRouter`:

```tsx
// components/BackButton.tsx
"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  return <button onClick={() => router.back()}>Back</button>;
}
```

| Command | Meaning |
| --- | --- |
| `router.push("/menu")` | Go to this page |
| `router.replace("/menu")` | The same, but without an entry for the back button |
| `router.back()` | One step back |
| `router.refresh()` | Fetch the content of this page again |

**Look at the import!** It must be `next/navigation`. In old tutorials, you see `next/router`. This does not work in the folder `app`.

If it is a normal link, use `<Link>` and not `router.push`. A real link can be opened in a new tab, and it is prepared in advance.

## Jumping to a place on the page

`<Link href="/menu#cold">` opens the menu and scrolls to the element with `id="cold"`. If you have a header that sticks to the top, give the target `scroll-margin-top`, or in Tailwind `scroll-mt-20`.

## Old addresses

If you rename a page, old links lead nowhere. Write them into the settings:

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [{ source: "/drinks", destination: "/menu", permanent: true }];
  },
};

export default nextConfig;
```

`permanent: true` tells search engines: "It has moved for ever." Use it only if you are sure, because browsers remember it for a long time.

## Common mistakes

- **`<a href="/menu">` inside your app.** The whole page is loaded again.
- **Importing `useRouter` from `next/router`.**
- **A button with `router.push`** where a link belongs.
- **The whole layout as a Client Component,** only because one link needs `usePathname`.

## Check yourself

1. What does Next.js do as soon as a `<Link>` becomes visible?
2. Which hook gives you the address of the open page?
3. You want to send a visitor away while the page is still being built on the server. What do you use?
4. When is `<a>` right?

## Answers

1. It prepares the page behind it, so that the click feels quick.
2. `usePathname` from `next/navigation`.
3. `redirect`.
4. For links to other websites.
