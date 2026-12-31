---
title: Styling, fonts and images
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Tailwind is already set up in your project, so you can style at once. This note shows you what is special in Next.js: quick fonts and small pictures without any effort.

## Think of moving house

If you pack badly, you carry huge boxes with a lot of air in them. A professional packs exactly what is needed, in a box that fits. `next/font` and `next/image` are these professionals: they pack fonts and pictures for you.

## Styling

Everything from the React notes works here too:

- **Tailwind** in `className`. This is the normal way.
- **`app/globals.css`** for things that apply everywhere, and for your `@theme`.
- **CSS Modules**, such as `Card.module.css`, if you want to write your own CSS for one component.

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-brand: #92400e;
  --color-brand-soft: #fef3c7;
}
```

You import `globals.css` only **once**, in the main layout.

## Fonts

Normally, a web font has two problems. The browser must ask another company's server, for example Google. And while the font is loading, the text **jumps**, because the letters suddenly have another width.

`next/font` solves both. It downloads the font **while your app is being built** and delivers it from your own site:

```tsx
// app/layout.tsx
import { Lora } from "next/font/google";
import "./globals.css";

const lora = Lora({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={lora.className}>
      <body>{children}</body>
    </html>
  );
}
```

- The name of the font is the name of the function. A space becomes an underscore: `Open_Sans`.
- **`subsets`** says which letters you need. `latin` is enough for English.

The visitor's browser never talks to Google. This is also good for privacy.

If you want the font only for headings, give it a CSS variable and make a Tailwind class from it:

```tsx
import { Lora } from "next/font/google";

const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });
// then on <html>: className={lora.variable}
```

```css
@theme inline {
  --font-title: var(--font-lora);
}
```

Now the class `font-title` exists.

You have the font as a file? Then use `next/font/local`.

## Pictures with `<Image>`

A photo from a phone is often 4000 pixels wide and 5 MB big. If you show it at 400 pixels, the visitor still loads all of it. `<Image>` takes care of this:

```tsx
// app/page.tsx
import Image from "next/image";

export default function HomePage() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold text-brand">Bean &amp; Cup</h1>
      <Image src="/shop.jpg" alt="Our shop in the morning" width={800} height={600} className="mt-4 rounded-xl" />
    </main>
  );
}
```

Put the photo into the folder `public`. In the address, you leave out `public`: `public/shop.jpg` becomes `/shop.jpg`.

What `<Image>` does for you:

- It makes **smaller versions** and sends each device the right one.
- It uses a **modern format** such as WebP.
- It loads pictures further down **only when somebody scrolls there**.
- It keeps the **space free**, so the text does not jump.

`width` and `height` are the size of the **original**. Next.js needs them for the shape. The size on the page is still decided by your CSS, for example with `className="w-full"`.

If you import the picture, you do not even need to write the size:

```tsx
import Image from "next/image";
import shop from "@/public/shop.jpg";

export default function Photo() {
  return <Image src={shop} alt="Our shop in the morning" placeholder="blur" />;
}
```

`placeholder="blur"` shows a blurred version until the picture is there.

### The big picture at the top

This is the one picture that should **not** wait. Tell Next.js:

```tsx
import Image from "next/image";

export default function Hero() {
  return <Image src="/hero.jpg" alt="Coffee being poured" width={1600} height={900} loading="eager" fetchPriority="high" />;
}
```

Do this for one picture per page, not for all of them.

### A picture that fills its box

If you do not know the size, use `fill`. The picture then fills its parent. The parent needs `relative` and a size:

```tsx
import Image from "next/image";

export default function Cover() {
  return (
    <div className="relative aspect-video">
      <Image src="/shop.jpg" alt="Our shop in the morning" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
    </div>
  );
}
```

`sizes` says how wide the picture will be: on a phone the whole width, otherwise half of it. So Next.js can choose the right file.

### Pictures from another website

For safety, you have to allow other addresses:

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "covers.openlibrary.org" }],
  },
};

export default nextConfig;
```

Otherwise, strangers could use your server to make their pictures smaller.

## Icons and the picture for the tab

If you put a file with the name `icon.svg` or `favicon.ico` into the folder `app`, Next.js uses it for the browser tab. You do not have to write anything.

## Common mistakes

- **`src="/public/shop.jpg"`.** Leave out `public`.
- **`<Image>` without `width` and `height`** or `fill`. Next.js shows an error.
- **`fill` without `relative`** on the parent. The picture covers the whole page.
- **Importing `globals.css` in every page.**
- **No `alt`.** Describe the picture, or write `alt=""` if it is only decoration.

## Check yourself

1. Where do you put pictures, and how do you write their address?
2. Name two things that `<Image>` does for you.
3. Why does the text not jump with `next/font`?
4. A picture comes from another website, and you see an error. What do you do?

## Answers

1. Into the folder `public`. `public/tea.jpg` becomes `/tea.jpg`.
2. For example, it makes smaller versions, uses a modern format, loads late, and keeps the space free.
3. The font is prepared together with your app, and Next.js uses a replacement font of a similar size until it is there.
4. Allow the address in `next.config.ts` under `images.remotePatterns`.
