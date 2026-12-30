---
title: Responsive design
reviewed: 2026-12-30
reviewEveryMonths: 12
---

People open your page on a small phone, a tablet and a big monitor. **Responsive** means that it looks good on all of them. In Tailwind this is easy: you put a short word such as `md:` in front of a class.

## Think of a table that you can pull out

At home you have a table for two people. When guests come, you **pull it out**, and it becomes bigger. You do not buy a second table. You start small and add something when there is more room.

This is the most important idea of this note: **start with the phone, then add.**

## The five sizes

| Prefix | Works from | Typical device |
| --- | --- | --- |
| *(none)* | 0 | Phones, and **everything else** |
| `sm:` | 640px | Big phones |
| `md:` | 768px | Tablets |
| `lg:` | 1024px | Laptops |
| `xl:` | 1280px | Desktops |
| `2xl:` | 1536px | Big monitors |

Such a border between two layouts is called a **breakpoint**.

## The rule that everybody gets wrong at first

A prefix means "from this size **and bigger**".

```html
<p class="text-base md:text-xl">Hello</p>
```

- On a phone: `text-base`.
- From 768px: `text-xl`. And it stays like this on all bigger screens.

So **`sm:` does not mean "on small phones"**. It means "from 640px up". For phones, you write **no prefix at all**.

## From one column to three

```html
<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
  <div class="rounded-xl border border-gray-200 p-6">Espresso</div>
  <div class="rounded-xl border border-gray-200 p-6">Latte</div>
  <div class="rounded-xl border border-gray-200 p-6">Mocha</div>
</div>
```

Read it like a sentence: "A grid with some space. **From tablets,** two columns. **From laptops,** three." On a phone there is only one column, because a grid has one column if you do not say anything else.

## From below each other to side by side

```html
<div class="flex flex-col gap-6 md:flex-row md:items-center">
  <img class="w-full rounded-xl bg-gray-200 md:w-1/2" src="shop.jpg" alt="Our shop" />
  <div>
    <h2 class="text-2xl font-bold md:text-4xl">Come and visit us</h2>
    <p class="mt-2 text-gray-600">We are next to the old station.</p>
  </div>
</div>
```

On a phone, the text is below the picture. From 768px, it is next to it, and the title is bigger.

## Show and hide

```html
<nav aria-label="Main">
  <button class="rounded-lg border border-gray-300 px-4 py-2 md:hidden" type="button">Menu</button>
  <ul class="hidden gap-6 md:flex">
    <li><a href="/menu">Our coffee</a></li>
    <li><a href="/visit">Visit us</a></li>
  </ul>
</nav>
```

- `md:hidden`: visible on the phone, hidden from 768px.
- `hidden md:flex`: hidden on the phone, visible from 768px.

(The button needs a little more work to open the menu. You will see it in the next project.) Do not hide **important** content on phones. Rearrange it.

## Only up to a size: `max-`

Sometimes a rule is only for small screens. `max-md:` means "below 768px":

```html
<div class="max-md:text-center">Centred only on small screens</div>
```

Use it rarely. If you mix `md:` and `max-md:` everywhere, your code is hard to read.

## Container queries: look at the box, not at the screen

A card can be in a wide main part or in a narrow sidebar. The **screen** is the same, but the card has much less room. `md:` cannot know this. A **container query** can:

```html
<div class="@container">
  <article class="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 @md:flex-row">
    <img class="aspect-video rounded-lg bg-gray-200 object-cover @md:w-48" src="latte.jpg" alt="A latte" />
    <div>
      <h3 class="font-semibold">Latte</h3>
      <p class="text-gray-600">Espresso with a lot of warm milk.</p>
    </div>
  </article>
</div>
```

1. The parent gets `@container`. It says: "measure **me**".
2. The children use prefixes with an **@**, such as `@md:`.

Be careful: the sizes are different! `md:` is a **screen** of 768px, but `@md:` is a **box** of 448px (28rem).

Use normal prefixes for the big parts of the page, and container queries for components that you use in different places.

## How to work

1. Make your browser window **narrow**.
2. Build the phone version without any prefix.
3. Slowly make the window wider.
4. When it starts to look bad, add a prefix.

If you do it the other way round, you need twice as many classes.

## Common mistakes

- **Using `sm:` for phones.** No prefix is for phones.
- **Starting with the desktop.** You will then have to repair everything for the phone.
- **Forgetting the viewport line** in the `<head>`. Without `<meta name="viewport" ...>`, a phone acts as if it were a wide screen.
- **`@md:` without `@container`** on a parent. Nothing happens.

## Check yourself

1. What does `text-sm lg:text-lg` look like on a tablet of 800px?
2. Write a grid with one column on phones and four columns from 1024px.
3. Something must be visible only on phones, below 768px. Which class do you use?
4. When is a container query better than `md:`?

## Answers

1. `text-sm`. The `lg:` starts only at 1024px.
2. `grid lg:grid-cols-4`, and probably a `gap-`.
3. `md:hidden`.
4. When the same component is used in places with different widths, such as a main part and a sidebar.
