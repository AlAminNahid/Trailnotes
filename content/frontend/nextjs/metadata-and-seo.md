---
title: Metadata and SEO
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Your site is ready, but will anybody find it? Search engines and chat apps read things that your visitors do not see: the title, a description, and a preview picture. In Next.js, you write them as a small object.

## Think of a book in a shop window

You do not read the whole book in the window. You see the title, the cover and a few words on the back. These decide whether you go in. **Metadata** is the cover of your page.

## Title and description

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://bean-and-cup.example"),
  title: { default: "Bean & Cup | Café at the station", template: "%s | Bean & Cup" },
  description: "Freshly roasted coffee every morning. Open every day from 8 to 18.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

```tsx
// app/visit/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Visit us",
  description: "You find us at Station Road 1, next to the old station.",
};

export default function VisitPage() {
  return <h1>Visit us</h1>;
}
```

- **`template`**: `%s` is replaced by the title of the page. So this page is called "Visit us | Bean & Cup".
- **`default`** is used if a page has no title of its own.
- **`metadataBase`** is the address of your site. Next.js needs it to make complete addresses, for example for pictures.

`metadata` works only in **Server Components**. If your page has `"use client"`, move the part with the clicks into its own component.

## Titles from your data

Each drink should have its own title. For this there is a function:

```tsx
// app/menu/[id]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { drinks } from "@/lib/drinks";

export function generateStaticParams() {
  return drinks.map((drink) => ({ id: drink.id }));
}

export async function generateMetadata({ params }: PageProps<"/menu/[id]">): Promise<Metadata> {
  const { id } = await params;
  const drink = drinks.find((item) => item.id === id);
  if (!drink) return { title: "Not found" };

  return {
    title: drink.name,
    description: drink.description,
    alternates: { canonical: `/menu/${drink.id}` },
  };
}

export default async function DrinkPage({ params }: PageProps<"/menu/[id]">) {
  const { id } = await params;
  const drink = drinks.find((item) => item.id === id);
  if (!drink) notFound();
  return <h1>{drink.name}</h1>;
}
```

If the title and the page need the same data from a database, load it with a function that remembers (`cache` or `"use cache"`). Then the database is asked only once.

**`canonical`** says: "This is the main address of this page." It helps if the same page can be reached in several ways, for example with `?from=newsletter`.

## The preview picture

If somebody sends your link in a chat, a picture should appear. The simplest way: put a picture with the name **`opengraph-image.png`** (1200 × 630 pixels) into the folder `app`. That is all.

You can even **draw** it with code, for example with the name of the drink:

```tsx
// app/menu/[id]/opengraph-image.tsx
import { ImageResponse } from "next/og";
import { drinks } from "@/lib/drinks";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A drink from Bean & Cup";

export default async function DrinkImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const name = drinks.find((drink) => drink.id === id)?.name ?? "Bean & Cup";

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#92400e", color: "white", fontSize: 96 }}>
        {name}
      </div>
    ),
    size,
  );
}
```

Only simple CSS works here. A `<div>` with several children needs `display: "flex"`.

## A map for search engines

The **sitemap** lists all your pages:

```ts
// app/sitemap.ts
import type { MetadataRoute } from "next";
import { drinks } from "@/lib/drinks";

const site = "https://bean-and-cup.example";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site },
    { url: `${site}/visit` },
    ...drinks.map((drink) => ({ url: `${site}/menu/${drink.id}` })),
  ];
}
```

And **`robots.ts`** says what they should leave out:

```ts
// app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/staff" },
    sitemap: "https://bean-and-cup.example/sitemap.xml",
  };
}
```

You then find them at `/sitemap.xml` and `/robots.txt`.

Careful: `disallow` is only a **request**. It protects nothing, and everybody can read the file. Protect secret pages with a login.

If a page should not appear in search results, write `robots: { index: false }` into its `metadata`.

## What helps most

No metadata can save a bad page. This is what search engines really look for:

1. **Useful content** that answers a question.
2. **Real HTML from the server.** With Next.js, you have it already.
3. **Clear headings:** one `<h1>`, and then `<h2>`.
4. **Speed,** especially on a phone.
5. **Links** from other pages to yours.

Tricks, such as repeating the same word fifty times, do more harm than good.

## Testing it

- Look at the source code (Ctrl+U) and search for `<title>`.
- Use the free **Google Search Console** to see how Google finds your site.
- Send yourself the link in a chat. Does the picture appear? (The apps remember it for a while.)

## Common mistakes

- **`metadata` in a Client Component.** It does not work.
- **The same title on every page.**
- **Forgetting `metadataBase`.** Then the address of the preview picture is wrong.
- **`index: false` left over from testing.** Your site is then never found.

## Check yourself

1. What does `template: "%s | Bean & Cup"` do?
2. How do you make a title from your data?
3. What is the simplest way to get a preview picture?
4. Does `robots.ts` protect a secret page?

## Answers

1. It adds the name of the shop to the title of every page.
2. With the function `generateMetadata`.
3. Put a file `opengraph-image.png` into the folder `app`.
4. No. It is only a request, and everybody can read it. Use a login.
