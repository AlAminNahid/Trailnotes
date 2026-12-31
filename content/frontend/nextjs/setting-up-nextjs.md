---
title: Setting up Next.js
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You will create your first project and look around in it. It takes five minutes.

## Think of a new flat with instructions

You move into a flat that already has light, water and heating. On the wall hangs a plan: "The kitchen is here, and the fuse box is there." The command below builds this flat. This note is the plan.

## Create the project

You need [Node.js](https://nodejs.org) (take the LTS version).

```bash
npx create-next-app@latest coffee-shop
```

It asks whether you want the recommended settings. Say **yes**. You then get TypeScript, Tailwind CSS, a linter and the App Router. This is exactly what we need.

```bash
cd coffee-shop
npm run dev
```

Open `http://localhost:3000`. You see a welcome page.

## What is in the folder?

```text
coffee-shop/
├── app/                 your pages. You will spend most of your time here
│   ├── layout.tsx       the frame around all pages
│   ├── page.tsx         the start page
│   └── globals.css      styles for everything
├── public/              pictures and other files
├── next.config.ts       settings of Next.js
├── package.json
└── tsconfig.json
```

### `app/page.tsx`: the start page

Delete everything in it, and write:

```tsx
// app/page.tsx
export default function HomePage() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Bean &amp; Cup</h1>
      <p className="mt-2">Fresh coffee every morning.</p>
    </main>
  );
}
```

Save, and the page changes at once. This is a normal React component. New is only that the **name of the file** has a meaning: `page.tsx` is always a page.

### `app/layout.tsx`: the frame

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bean & Cup",
  description: "Fresh coffee every morning",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

There is no `index.html` in Next.js. Instead, this file writes the `<html>` and `<body>`. `children` is the page that is being shown. `metadata` sets the title in the browser tab.

This file **must** exist.

## The settings

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
```

Look whether these two lines are in your file. New projects have them. They switch on the modern way to remember results (**Cache Components**) and to prepare pages before a click. **All the following notes need them.**

## Where does `console.log` appear?

Try it. Write this into your page:

```tsx
export default function HomePage() {
  console.log("Hello from the page");
  return <h1>Bean &amp; Cup</h1>;
}
```

Look into the Console of your browser and into the terminal. The text comes from the **terminal**! Your page ran on the server, and the server is at the moment your own computer. (While you develop, Next.js also shows it in the browser, with the note "Server".)

If you ever search for a `console.log`, ask yourself: where does this component run?

## Three commands

| Command | What does it do? |
| --- | --- |
| `npm run dev` | For working. It updates at once and shows helpful errors |
| `npm run build` | Checks the types and builds the finished version |
| `npm run start` | Starts the finished version |

`npm run dev` is slower than the finished version. If you want to know how fast your site really is, use `build` and `start`.

## Short paths with `@/`

In a deep folder, imports get ugly: `../../../lib/drinks`. In Next.js, you may write **`@/lib/drinks`**. The `@` means "from the main folder of the project". It works everywhere, and the path stays right if you move the file.

## The small sign in the corner

While you develop, you see a small round button at the bottom left. If something is wrong, it turns red and shows a clear message, often with a suggestion. **Read it.** The error messages in Next.js are unusually good.

## Common mistakes

- **`page.tsx` has another name.** `home.tsx` is not a page. The name must be exact.
- **Forgetting `export default`.** Then Next.js finds no page in the file.
- **Deleting `<html>` and `<body>`** from the main layout.
- **Port 3000 is taken.** An old project is still running somewhere. Next.js then takes 3001. Look at the address in the terminal.

## Check yourself

1. Which file is the start page?
2. What is `layout.tsx` for?
3. Your `console.log` does not appear where you expect it. Where do you look?
4. What does `@/lib/drinks` mean?

## Answers

1. `app/page.tsx`.
2. It is the frame around all pages, with `<html>` and `<body>`.
3. In the terminal, because the page runs on the server.
4. The file `drinks` in the folder `lib`, seen from the main folder of the project.
