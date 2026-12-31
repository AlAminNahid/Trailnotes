---
title: 'What is Next.js?'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

React builds the visible part of an app. But a real website needs more: several pages, data from a database, a login, and it should be found by Google. **Next.js** is a **framework** that is built on React and brings all of this with it.

You should know React first: components, props, state and `Suspense`. If you do, you already know more than half of Next.js.

## Think of a restaurant with a kitchen

With React and Vite, you deliver **ingredients** to the guest. The guest gets an empty plate and a recipe, and has to cook at the table. It works, but they wait, and they see an empty plate first.

Next.js has a **kitchen**. The dish is cooked there and comes to the table finished. The guest can begin to eat at once.

The kitchen is the **server**. The table is the **browser**.

## The difference that you can see

Open a page that was made only with React and look at its source code (Ctrl+U). You find something like this:

```html
<body>
  <div id="root"></div>
  <script src="/assets/index.js"></script>
</body>
```

There is nothing in it! First the browser must load the JavaScript, then run it, then load the data. Only then do you see something.

With Next.js, the finished HTML arrives:

```html
<body>
  <h1>Bean &amp; Cup</h1>
  <ul>
    <li>Espresso, €2.00</li>
    <li>Latte, €3.50</li>
  </ul>
</body>
```

This has three advantages:

- **People see something sooner,** even on a slow phone.
- **Search engines** and apps that show a preview can read your page easily.
- **Secrets stay in the kitchen.** The server can talk to the database, and nobody in the browser sees the password.

## What does Next.js bring with it?

| You need | In React alone | In Next.js |
| --- | --- | --- |
| Several pages | An extra router | Folders and files |
| Data | An effect or a library | `await` directly in the component |
| Saving something | Your own backend | A function that runs on the server |
| An API | A second project | A file `route.ts` |
| Small, quick pictures | By hand | The component `<Image>` |
| Title and preview for search engines | By hand | `metadata` |

With Next.js, frontend **and** backend live in one project. This is why people call it a *full-stack* framework.

## Two kinds of components

This is the most important new idea. In Next.js, there are:

- **Server Components.** They run in the kitchen, and only their finished result goes to the browser. This is the **normal case**.
- **Client Components.** They also work at the table and can react to clicks. These are the components that you know from React.

You will learn exactly how they work together in the second part. Until then, just remember: **in Next.js, a component runs on the server unless you say something else.**

## Do I always need Next.js?

No.

| Next.js fits well | Vite with React is enough |
| --- | --- |
| Shops, blogs, company websites | A tool behind a login |
| Pages that Google should find | A small calculator or game |
| You need frontend and backend | A backend already exists |

## Watch out for old tutorials

Next.js changes quickly. These notes use **version 16** with the **App Router**. You recognise old instructions by these signs:

| Old | Today |
| --- | --- |
| A folder `pages` with `getServerSideProps` | A folder `app` with `await` in the component |
| `middleware.ts` | `proxy.ts` |
| `params.id` without waiting | `await params` |
| `fetch(url, { next: { revalidate: 60 } })` | `'use cache'` with `cacheLife` |

If a tutorial starts with the folder `pages`, look for a newer one.

## Common mistakes

- **Starting with Next.js before React.** Then you do not know what belongs to which. Learn React first.
- **Thinking that everything is new.** Components, props, `map` and `Suspense` are the same.
- **Putting `"use client"` everywhere,** because then it "works as before". You then lose the biggest advantages.

## Check yourself

1. What is the difference between React and Next.js?
2. Why does a visitor see something sooner with Next.js?
3. Where does a component run in Next.js if you say nothing else?
4. A tutorial uses `getServerSideProps`. What do you know about it?

## Answers

1. React is a library for the visible part. Next.js is a framework built on it, with pages, a server, data and much more.
2. The finished HTML comes from the server. The browser does not have to load and run JavaScript first.
3. On the server.
4. It is for the older Pages Router. Today, you use the folder `app`.
