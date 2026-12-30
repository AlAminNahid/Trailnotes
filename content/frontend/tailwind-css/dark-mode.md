---
title: Dark mode
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Many people like dark screens, especially in the evening. With Tailwind, you add dark mode with one prefix: `dark:`.

## Think of clothes for day and night

You have clothes for the day and pyjamas for the night. You are the same person. You only change what you wear. Your page is the same too: the same text and the same layout, only with other colours.

## The simple way: follow the device

```html
<div class="bg-white p-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
  <h2 class="text-xl font-bold">Good evening</h2>
  <p class="mt-2 text-gray-600 dark:text-gray-400">We are open until 18:00.</p>
</div>
```

Read it like this: "White background. **In dark mode,** nearly black. Dark text. **In dark mode,** light text."

You do not have to do anything else. Tailwind looks at the setting of the device.

To test it, open DevTools, press Ctrl+Shift+P (Cmd+Shift+P on a Mac), type "dark" and choose the line with `prefers-color-scheme: dark`.

## Which colours?

A simple rule for the beginning: **turn the scale around.** What was light becomes dark, and what was dark becomes light.

| For | Light | Dark |
| --- | --- | --- |
| Page | `bg-white` | `dark:bg-gray-950` |
| Card | `bg-gray-50` | `dark:bg-gray-900` |
| Normal text | `text-gray-900` | `dark:text-gray-100` |
| Quiet text | `text-gray-600` | `dark:text-gray-400` |
| Lines | `border-gray-200` | `dark:border-gray-800` |
| Links | `text-blue-700` | `dark:text-blue-400` |

Three tips from experience:

- **No pure black with pure white.** It is too hard for the eyes. Take `gray-950` and `gray-100`.
- **Cards are a little lighter than the page.** In the dark, shadows are nearly invisible, so the lighter colour shows what is on top.
- **Strong colours need a lighter step.** A dark blue text on black is unreadable.

## Tell the browser too

The scroll bar, the form fields and the date picker come from the **browser**. Without help, they stay bright. Put this on the `<html>` element:

```html
<html lang="en" class="scheme-light-dark">
```

It creates `color-scheme: light dark` and says: "this page can do both".

## With a switch for the visitor

Some people want to decide themselves. For this, `dark:` must no longer look at the device. It must look at a **class** on the `<html>` element.

**Step 1.** Change the meaning of `dark:` in `style.css`:

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));
```

Now `dark:` works when `<html>` has the class `dark`.

**Step 2.** Put this small script in the `<head>`. It runs before anything is shown:

```html
<script>
  const saved = localStorage.getItem("theme");
  const deviceIsDark = matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = saved ? saved === "dark" : deviceIsDark;
  document.documentElement.classList.toggle("dark", dark);
</script>
```

In words: "Has the visitor chosen something before? Then use it. If not, use the setting of the device."

It must be in the `<head>`. At the end of the page, the visitor would first see a bright flash.

**Step 3.** Add a button:

```html
<button class="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700" id="theme" type="button">
  Change light or dark
</button>

<script>
  document.querySelector("#theme").addEventListener("click", () => {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
</script>
```

`toggle` adds the class if it is missing, and removes it if it is there. `localStorage` remembers the choice for the next visit.

With a switch, use `class="scheme-light dark:scheme-dark"` on the `<html>` element, so that the scroll bar follows the switch too.

## Pictures in the dark

A logo with black text disappears on a dark background. Use two pictures and show only one:

```html
<img class="dark:hidden" src="logo-dark-text.svg" alt="Bean &amp; Cup" />
<img class="hidden dark:block" src="logo-light-text.svg" alt="Bean &amp; Cup" />
```

If your logo is an SVG directly in the HTML, it is even easier: `fill-current` gives it the colour of the text.

## A shorter way

After a while, you will be tired of writing `bg-white dark:bg-gray-900` a hundred times. In *Your own design with @theme*, you will make names such as `bg-card` that know both colours.

## Common mistakes

- **Adding dark mode at the very end.** Do it part by part, while you build.
- **Forgetting the borders.** A `border-gray-200` shines like a lamp in the dark.
- **Changing the background but not the text.** Then you have dark text on a dark background.
- **The script is at the end of the page.** The page flashes white.

## Check yourself

1. Without any settings, how does Tailwind know that it should use the `dark:` classes?
2. Add dark mode to `bg-white text-gray-900`.
3. Why should the script be in the `<head>`?
4. In the dark, you cannot see where a card ends. What can you do?

## Answers

1. It looks at the setting of the device (`prefers-color-scheme`).
2. For example, `bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100`.
3. It must set the class before the page is shown. Otherwise the visitor sees a bright flash.
4. Make the card a little lighter than the page, or give it a thin border, such as `dark:border-gray-800`.
