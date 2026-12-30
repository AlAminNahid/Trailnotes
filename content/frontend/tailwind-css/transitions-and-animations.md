---
title: Transitions and animations
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A small, soft movement makes a page feel good. A lot of movement makes people leave. This note shows you the classes, and also when to stop.

## Think of a soft-close drawer

A cheap drawer closes with a bang. A good kitchen drawer slows down at the end and closes softly. Both do the same job, but one feels better. A **transition** is this softness.

## Soft changes with `transition`

```html
<button class="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors duration-200 hover:bg-blue-800">
  Order
</button>
```

Without `transition-colors`, the colour jumps. With it, the colour changes softly in 200 milliseconds.

Put `transition-` on the **normal** state, without `hover:`. Then it works in both directions, in and out.

| Class | What changes softly? |
| --- | --- |
| `transition-colors` | Colours |
| `transition-opacity` | Fading in and out |
| `transition-transform` | Moving, turning, growing |
| `transition-shadow` | Shadows |
| `transition` | All of these together |

Two more classes set the time and the feeling:

- **`duration-200`** is 200 milliseconds. Between 150 and 300 is good for most things.
- **`ease-out`** starts fast and ends slowly. It is good for things that appear.

If you do not write a duration, Tailwind takes 150 milliseconds.

## Move, turn and grow

| Class | CSS it creates |
| --- | --- |
| `scale-105` | `scale: 105%` |
| `rotate-45` | `rotate: 45deg` |
| `opacity-0` | `opacity: 0` |

There is also `translate-x-4` (1rem to the right) and `-translate-y-1` (a little **up**, because of the minus).

These movements **do not push other elements away**. They are also easy work for the browser, so they stay smooth even on a cheap phone. Do not animate the width, the height or the margin.

## A card that rises

```html
<a
  class="block max-w-xs rounded-xl border border-gray-200 bg-white p-6 shadow-sm
         transition duration-200 hover:-translate-y-1 hover:shadow-lg"
  href="/latte"
>
  <h3 class="font-semibold">Latte</h3>
  <p class="mt-1 text-gray-600">Espresso with a lot of warm milk.</p>
</a>
```

The card moves up by 4 pixels, and its shadow gets bigger. It feels as if it comes towards you.

## Ready-made animations

A transition needs a reason, such as hover. An **animation** runs by itself. Tailwind has four of them:

| Class | Looks like | Good for |
| --- | --- | --- |
| `animate-spin` | A turning wheel | "Loading" |
| `animate-pulse` | Softly fading in and out | Grey boxes while the content loads |
| `animate-ping` | A circle that grows and disappears | A small "new" dot |
| `animate-bounce` | A bouncing ball | An arrow that says "scroll down" |

**A loading circle:**

```html
<div class="flex items-center gap-3" role="status">
  <span class="size-6 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></span>
  Loading…
</div>
```

It is only a round box with a grey border, and the top part is blue. When it turns, it looks like a wheel.

**Grey boxes while you wait:**

```html
<div class="max-w-xs animate-pulse" aria-hidden="true">
  <div class="aspect-video rounded-lg bg-gray-200"></div>
  <div class="mt-4 h-4 w-3/4 rounded bg-gray-200"></div>
  <div class="mt-2 h-4 w-1/2 rounded bg-gray-200"></div>
</div>
```

This is called a **skeleton**. It shows where the content will be.

## Your own animation

Give it a name in `style.css`. Then a class with this name exists:

```css
@theme {
  --animate-slide-up: slide-up 0.4s ease-out;

  @keyframes slide-up {
    from {
      opacity: 0;
      translate: 0 1rem;
    }
  }
}
```

```html
<p class="animate-slide-up">Welcome!</p>
```

There is only a `from`. The end is the normal look of the element, so it is always visible after the animation.

## Think of people who do not like movement

Some people get dizzy or sick from movement. They can turn it off in the settings of their device, and your page should respect that:

- **`motion-safe:`** means "only if movement is welcome".
- **`motion-reduce:`** means "only if the visitor wants less movement".

```html
<a class="inline-block rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-800 motion-safe:hover:-translate-y-1" href="/order">
  Order
</a>
```

The colour changes for everybody. The button moves only for people who are fine with it.

## Common mistakes

- **`hover:transition`.** The way back is then a hard jump. Write `transition` without `hover:`.
- **Too slow.** Half a second feels long when you click something.
- **Everything moves.** Then nothing is special, and people get tired.
- **A loading circle without a text.** People who cannot see it know nothing.

## Check yourself

1. The colour changes softly when you point at the button, but jumps back. What is wrong?
2. Which classes make a picture grow a little on hover, softly?
3. Why is `hover:-translate-y-1` better than `hover:-mt-1`?
4. What does `motion-safe:animate-bounce` do?

## Answers

1. The `transition` has the prefix `hover:`. Remove the prefix.
2. For example, `transition-transform duration-200 hover:scale-105`.
3. A translate does not push the other elements around, and it is easier for the browser.
4. The element bounces only if the visitor has not asked for less movement.
