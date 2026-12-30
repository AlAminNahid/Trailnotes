---
title: Hover, focus and other states
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A button should react when you touch it. A form field should turn red when something is wrong. In Tailwind, you put the **state** in front of the class: `hover:`, `focus-visible:`, `disabled:` and so on.

## Think of a lamp with a motion sensor

The lamp is off. When somebody walks by, it turns on. When the person leaves, it turns off again. You do not press anything. The lamp has one rule: "**when** somebody is there, be bright". A class with `hover:` is such a rule.

## The most important states

```html
<button
  class="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white
         hover:bg-blue-700
         active:bg-blue-800
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600
         disabled:cursor-not-allowed disabled:opacity-50"
>
  Order
</button>
```

| Prefix | When? |
| --- | --- |
| `hover:` | The mouse is over it |
| `active:` | It is being pressed |
| `focus-visible:` | It was reached **with the keyboard** |
| `focus:` | It has the focus, in any way |
| `disabled:` | It is switched off |
| `visited:` | A link was already opened |

You may break the class list over several lines, as you see here. It makes no difference to the browser.

**Good to know:** phones have no real hover. So Tailwind uses `hover:` only on devices that have a mouse. Never put something **important** behind hover.

## Several conditions at once

You can put prefixes one after another. Read them from left to right:

- `md:hover:underline`: from 768px, and when the mouse is over it.
- `dark:hover:bg-gray-700`: in dark mode, and when the mouse is over it.

## First, last, every second one

```html
<ul>
  <li class="border-b border-gray-200 py-3 last:border-b-0">Espresso</li>
  <li class="border-b border-gray-200 py-3 last:border-b-0">Latte</li>
  <li class="border-b border-gray-200 py-3 last:border-b-0">Tea</li>
</ul>
```

Every item has a line below it, but `last:border-b-0` removes it from the last one. In the same way there are `first:`, `odd:` and `even:`. For example, `even:bg-gray-50` gives every second table row a light grey background.

## The parent decides: `group`

You point at a **card**, and the **title inside** should change. The title does not know that the mouse is over the card. Give the parent the class `group`:

```html
<a class="group block max-w-xs rounded-xl border border-gray-200 p-6 hover:border-blue-600" href="/latte">
  <h3 class="font-semibold group-hover:text-blue-700">Latte</h3>
  <p class="mt-1 text-gray-600">Read more <span class="inline-block group-hover:translate-x-1">→</span></p>
</a>
```

- `group` on the parent: "I am the one to watch".
- `group-hover:` on the child: "when the mouse is over **the parent**".

## The neighbour decides: `peer`

With `peer`, an element looks at its **neighbour before it**. This is useful for forms:

```html
<label class="block font-medium" for="email">Email</label>
<input
  class="peer mt-1 w-full rounded-lg border border-gray-400 px-3 py-2
         focus-visible:outline-2 focus-visible:outline-blue-600
         user-invalid:border-red-600"
  id="email"
  type="email"
  aria-describedby="email-error"
  required
/>
<p class="mt-1 hidden text-sm text-red-700 peer-user-invalid:block" id="email-error">
  Please enter an address like name@example.com
</p>
```

1. The field has the class `peer`.
2. The message is `hidden`.
3. `peer-user-invalid:block` shows it when the field is wrong.

Why `user-invalid:` and not `invalid:`? An empty required field is wrong from the beginning. With `invalid:`, everything would be red before the visitor has typed one letter. `user-invalid:` waits until they have tried.

Important: the `peer` must come **before** the element that looks at it.

## The child decides: `has-`

`has-` looks **inside**. Here, the whole box gets a blue border when its radio button is chosen:

```html
<label class="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-300 p-4 has-checked:border-blue-600 has-checked:bg-blue-50">
  <input type="radio" name="size" value="large" />
  Large cup
</label>
```

## Open or closed

```html
<details class="group rounded-lg border border-gray-200 p-4">
  <summary class="cursor-pointer font-semibold group-open:text-blue-700">Do you have oat milk?</summary>
  <p class="mt-2 text-gray-600">Yes, at no extra cost.</p>
</details>
```

`open:` works on the element itself, and `group-open:` works on something inside it.

For your own menus, there is `aria-expanded:`. It reads the attribute that you set for screen readers anyway, so the look and the meaning always fit together.

## Before, after and placeholder

| Prefix | What does it style? |
| --- | --- |
| `placeholder:` | The grey hint text in a field |
| `before:` / `after:` | A small extra box before or after the content |
| `file:` | The button of a file upload |
| `marker:` | The bullets of a list |

```html
<label class="font-medium after:ml-1 after:text-red-700 after:content-['*']" for="name">Name</label>
<input class="mt-1 block rounded-lg border border-gray-400 px-3 py-2 placeholder:text-gray-500" id="name" placeholder="Mina Rahman" />
```

## Common mistakes

- **Only `hover:` and no `focus-visible:`.** Keyboard users see nothing.
- **`group-hover:` without `group`** on a parent. Nothing happens.
- **`peer` after the element.** It must come before it.
- **A space after the colon.** `hover: underline` is two words. Write `hover:underline`.

## Check yourself

1. Which prefix do you use for people who move with the Tab key?
2. You point at a card, and the picture inside should change. Which two classes do you need?
3. Why is `user-invalid:` better than `invalid:`?
4. What does `lg:hover:bg-gray-100` mean?

## Answers

1. `focus-visible:`.
2. `group` on the card and `group-hover:...` on the picture.
3. It waits until the visitor has used the field. `invalid:` shows an error before they have typed anything.
4. On screens from 1024px, the background becomes light grey when the mouse is over the element.
