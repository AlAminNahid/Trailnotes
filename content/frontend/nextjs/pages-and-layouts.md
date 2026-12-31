---
title: Pages and layouts
reviewed: 2026-12-30
reviewEveryMonths: 6
---

In React Router, you wrote a list: this address shows this component. In Next.js, you do not need a list. **The folders are the addresses.**

## Think of a filing cabinet

A cabinet has drawers, and in the drawers there are folders. If somebody asks for "Drinks", you open the drawer "Drinks" and take out the sheet. In the folder `app`, it is the same: each folder is a part of the address, and the sheet in it is called `page.tsx`.

## From the folder to the address

| File | Address |
| --- | --- |
| `app/page.tsx` | `/` |
| `app/menu/page.tsx` | `/menu` |
| `app/visit/page.tsx` | `/visit` |
| `app/visit/parking/page.tsx` | `/visit/parking` |

A second page is nothing more than a new folder with a `page.tsx`:

```tsx
// app/menu/page.tsx
export default function MenuPage() {
  return (
    <>
      <h1>Our menu</h1>
      <ul>
        <li>Espresso</li>
        <li>Latte</li>
      </ul>
    </>
  );
}
```

Open `http://localhost:3000/menu`. That is all.

**Only a file called `page.tsx` makes an address.** You may put other files into the same folder, such as `DrinkCard.tsx`. Nobody can open them from outside.

## The frame: `layout.tsx`

Header and footer should be on every page. You put them into the layout **once**:

```tsx
// app/layout.tsx
import Link from "next/link";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Bean &amp; Cup</Link>
          <nav aria-label="Main">
            <Link href="/menu">Menu</Link> <Link href="/visit">Visit us</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>Open every day from 8 to 18</footer>
      </body>
    </html>
  );
}
```

`children` is the hole in the frame. The page comes in there. When somebody goes from `/menu` to `/visit`, only the page inside changes. The header stays, and so does everything that somebody has typed there.

## A frame in a frame

A folder may have its **own** layout. It applies to all pages in this folder:

```tsx
// app/visit/layout.tsx
import Link from "next/link";

export default function VisitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <nav aria-label="Visit">
        <Link href="/visit">Opening hours</Link> <Link href="/visit/parking">Parking</Link>
      </nav>
      {children}
    </div>
  );
}
```

```tsx
// app/visit/page.tsx
export default function VisitPage() {
  return <h1>We are open every day</h1>;
}
```

```tsx
// app/visit/parking/page.tsx
export default function ParkingPage() {
  return <h1>You can park behind the house</h1>;
}
```

The frames lie inside each other, like Russian dolls:

```text
app/layout.tsx              header and footer
  └── app/visit/layout.tsx       the small menu
        └── app/visit/parking/page.tsx    the content
```

Only the **main** layout has `<html>` and `<body>`.

## Folders that do not count

Sometimes you want to sort pages without changing the address. A folder in **round brackets** is invisible in the address:

```text
app/
├── (website)/
│   ├── layout.tsx         header for visitors
│   ├── page.tsx           /
│   └── menu/page.tsx      /menu
└── (staff)/
    ├── layout.tsx         another header for the staff
    └── orders/page.tsx    /orders
```

Such a **route group** is useful if two parts of your app look completely different.

A folder that begins with an **underscore**, such as `_components`, is ignored by the router. You can put helpers in there.

## The special files

Some file names have a meaning. Here is an overview. You will meet each of them in the next notes:

| File | Job |
| --- | --- |
| `page.tsx` | The page |
| `layout.tsx` | The frame |
| `loading.tsx` | What you see while waiting |
| `error.tsx` | What you see when something breaks |
| `not-found.tsx` | "This page does not exist" |
| `route.ts` | An address that gives data and not a page |

## Where do I put my components?

Next.js does not care. A simple order that works well:

```text
app/            only pages, layouts and the special files
components/     building blocks for several pages, such as Button.tsx
lib/            helpers and data, such as drinks.ts
```

If a component belongs to only one page, put it right next to this page.

## Common mistakes

- **`menu.tsx` in the folder `app`.** This makes no page. It must be `menu/page.tsx`.
- **A capital letter in the folder name.** Then the address has it too. Use small letters and hyphens: `opening-hours`.
- **`<html>` in a second layout.**
- **Copying the header into every page.** That is the job of the layout.

## Check yourself

1. Which file do you create for the address `/about/team`?
2. What is the difference between `page.tsx` and `layout.tsx`?
3. What happens to the header when you change to another page?
4. What do round brackets around a folder name do?

## Answers

1. `app/about/team/page.tsx`.
2. The page is the content of one address. The layout is the frame around several pages.
3. It stays as it is. Only the content inside changes.
4. The folder groups pages, but it does not appear in the address.
