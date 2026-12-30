---
title: Keeping Tailwind code clean
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Tailwind is quick at the beginning. In a big project, the long class lists can become a mess. A few simple habits prevent this.

## Think of a tidy toolbox

Everybody can throw tools into a box. Finding them again is the problem. A good worker always puts the hammer in the same place. It costs one second each time, and it saves hours.

## 1. Do not copy. Repeat with code

You have ten products, and each card has the same fifteen classes. **Do not copy the card ten times.** Write it once, and let the code repeat it.

With plain JavaScript:

```js
const coffees = [
  { name: "Espresso", price: "€2.00" },
  { name: "Latte", price: "€3.50" },
];

document.querySelector("#list").innerHTML = coffees
  .map(
    (coffee) => `
      <li class="rounded-xl border border-gray-200 p-6">
        <h3 class="font-semibold">${coffee.name}</h3>
        <p class="mt-1 text-gray-600">${coffee.price}</p>
      </li>`,
  )
  .join("");
```

(This is fine for texts that **you** wrote. Never put text from visitors into `innerHTML`, because it could contain harmful code.)

In React, Vue and similar tools, you make a **component** such as `<Button>`. The long class list then lives in one file, and everywhere else you just write `<Button>`. This is the main reason why Tailwind and components fit together so well. You will do this in the React notes.

## 2. `@apply`: your own class from Tailwind classes

If you have no components, you can put Tailwind classes into a class of your own:

```css
@import "tailwindcss";

@layer components {
  .btn {
    @apply cursor-pointer rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white;
  }

  .btn:hover {
    @apply bg-amber-900;
  }
}
```

```html
<button class="btn">Order</button>
<button class="btn px-8">A wider one</button>
```

Because `.btn` is in the layer `components`, a normal class such as `px-8` still wins over it.

Use `@apply` **rarely**: for a button or a form field in a project without components. If you make a class for everything, you are back at normal CSS, with all the names that you wanted to avoid.

## 3. Always write the classes in the same order

These two are the same for the browser, but not for your eyes:

```html
<div class="text-white p-4 hover:bg-blue-700 flex bg-blue-600 rounded-lg items-center"></div>
<div class="flex items-center rounded-lg bg-blue-600 p-4 text-white hover:bg-blue-700"></div>
```

Nobody has to sort them by hand. The official plugin **`prettier-plugin-tailwindcss`** does it when you save the file.

**Important:** the order in the HTML does **not** decide which class wins. In `class="p-8 p-4"`, you cannot know the winner by reading. Never write two classes for the same thing.

## 4. Write class names in full

This is the most common trap of all:

```js
// Does NOT work
const color = "red";
button.className = `bg-${color}-600`;
```

Remember how Tailwind works: it reads your files as **text** and looks for class names. In this file there is no `bg-red-600`. There are only the pieces. So Tailwind does not create the CSS.

Write the full names, for example in a small list:

```js
// Works
const colors = {
  danger: "bg-red-600 hover:bg-red-700",
  success: "bg-green-700 hover:bg-green-800",
};
button.className = colors["danger"];
```

Now both names are in the file as complete words, and Tailwind finds them.

If the value really comes from outside, for example a width in percent from your data, use a normal style:

```html
<div class="h-2 rounded-full bg-blue-600" style="width: 73%"></div>
```

## 5. Few square brackets

`mt-[13px]` here and `mt-[15px]` there is what we wanted to avoid. If you see many brackets, ask: does a value from the scale fit? Or does this value belong into the theme?

## 6. Your own small class with `@utility`

Sometimes a CSS trick has no Tailwind class. Then make one:

```css
@utility text-outline {
  -webkit-text-stroke: 1px currentColor;
}
```

It behaves like all the others, so `hover:text-outline` and `md:text-outline` work too.

## From version 3 to version 4

You will see older code. These are the most important changes:

| Version 3 | Version 4 |
| --- | --- |
| `@tailwind base;` and two more lines | `@import "tailwindcss";` |
| `tailwind.config.js` | `@theme` in the CSS file |
| `bg-gradient-to-r` | `bg-linear-to-r` |
| `bg-opacity-50` | `bg-black/50` |
| `flex-shrink-0` | `shrink-0` |
| `shadow-sm` | `shadow-xs` |
| `shadow` | `shadow-sm` |
| `rounded-sm` | `rounded-xs` |
| `rounded` | `rounded-sm` |
| `outline-none` | `outline-hidden` |
| `ring` | `ring-3` |
| `!p-4` | `p-4!` |

Look at `shadow-sm`: the name exists in **both** versions, but it means something different. So do not mix them.

There is a tool that does most of the work. Save your project first (for example with Git), and then run:

```bash
npx @tailwindcss/upgrade
```

Afterwards, look at every page. The tool is good, but not perfect. The official [upgrade guide](https://tailwindcss.com/docs/upgrade-guide) lists every change.

## A short checklist

- [ ] Is the same class list in three places? Make a component or a loop.
- [ ] Are two classes fighting for the same thing? Remove one.
- [ ] Is a class name put together from pieces? Write it in full.
- [ ] The same brackets again and again? Put the value into the theme.
- [ ] Can you still read the line? If not, break it over several lines.

## Common mistakes

- **`@apply` for everything.**
- **Class names from pieces,** such as `` `text-${size}` ``.
- **`p-8 p-4` on one element** and hoping that the last one wins.
- **`!` everywhere** to win a fight. Find out why there is a fight.

## Check yourself

1. Why does `` `bg-${color}-500` `` not work?
2. You have the same card in ten places. What is the best solution?
3. When is `@apply` a good idea?
4. An old tutorial says `flex-shrink-0`. What do you write today?

## Answers

1. Tailwind reads the files as text and looks for complete names. It never sees `bg-red-500`, so it does not create the CSS.
2. Write the card once, as a component or in a loop.
3. For small things that you use very often, such as buttons, in a project without components.
4. `shrink-0`.
