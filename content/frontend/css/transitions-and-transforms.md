---
title: Transitions and transforms
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **transition** makes a change in style happen **smoothly over time**, instead of jumping instantly. A **transform** changes an element's **shape and position** visually: moving, rotating, scaling or tilting it. Together they give a page its sense of polish.

## Think of a door and a light dimmer

A normal CSS change is like a light switch: off, then on, with nothing in between. A transition is like a **dimmer**: the light fades up gently. A transform is like **moving a picture on the wall** without rebuilding the room: you shift it, turn it or make it bigger, and the walls around it stay where they were.

## Transitions

A transition watches for a change in a property (for example when you hover) and **animates between the old and new values**.

```css
.button {
  background: royalblue;
  transition: background 0.3s ease;
}

.button:hover {
  background: crimson;
}
```

Hovering now makes the colour fade from blue to red over 0.3 seconds. Moving the mouse away fades it back. Put the `transition` on the **normal** state, so it works in both directions.

### The pieces

```css
.box {
  transition-property: background, transform;   /* what to animate */
  transition-duration: 0.3s;                    /* how long */
  transition-timing-function: ease-in-out;      /* the speed curve */
  transition-delay: 0s;                         /* wait before starting */
}
```

The shorthand is: `transition: property duration timing-function delay;`. You can list several, separated by commas:

```css
.card {
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
```

### Timing functions

They describe how the speed changes during the transition.

| Value | Feel |
| --- | --- |
| `linear` | Constant speed |
| `ease` | Starts slow, speeds up, ends slow (the default) |
| `ease-in` | Starts slow |
| `ease-out` | Ends slow (feels natural for things appearing) |
| `ease-in-out` | Slow at both ends |
| `cubic-bezier(...)` | Your own curve |

### Which properties can transition?

Only properties that have **values in between**: colours, sizes, opacity, transforms, shadows, and so on. A property that flips between named states, such as `display: none` to `block`, has nothing in between, so by default it switches at once.

### Fading in and out of `display: none`

For years this needed JavaScript or a trick with `visibility`. Now two features solve it, and all major browsers have supported them since 2024:

- **`allow-discrete`** lets `display` take part in a transition. The element stays visible until the fade-out has finished.
- **`@starting-style`** says where the fade-in starts from, because an element that was `display: none` has no earlier style to start from.

```css
.panel {
  display: none;
  opacity: 0;
  transition: opacity 0.3s, display 0.3s allow-discrete;
}

.panel.open {
  display: block;
  opacity: 1;

  @starting-style { opacity: 0; }   /* begin the fade-in from here */
}
```

An older browser just shows and hides the panel at once, which is a perfectly good fallback.

## Transforms

The `transform` property changes how an element is **drawn**, without affecting the layout of other elements. The element's original space stays reserved, and its neighbours do not move.

### The functions

```css
.a { transform: translate(40px, 20px); }   /* move right 40, down 20 */
.b { transform: translateX(100px); }       /* move horizontally */
.c { transform: scale(1.2); }              /* 120% of the size */
.d { transform: rotate(45deg); }           /* turn 45 degrees clockwise */
.e { transform: skew(10deg, 0); }          /* tilt */
```

| Function | Does |
| --- | --- |
| `translate(x, y)` | Moves the element |
| `scale(n)` | Enlarges (`n > 1`) or shrinks (`n < 1`) |
| `rotate(angle)` | Turns it (`deg`, `turn`) |
| `skew(x, y)` | Slants it |

### Combining transforms

List them in one `transform`. They apply **in order**, so the order matters:

```css
.x { transform: translateX(100px) rotate(45deg); }   /* move, then turn */
.y { transform: rotate(45deg) translateX(100px); }   /* turn first, so moving goes along the tilted direction */
```

Writing `transform` twice does not combine them. The second **replaces** the first.

### `transform-origin`

Transforms happen around a point, by default the centre of the element. Change it:

```css
.door { transform-origin: left center; transform: rotate(-30deg); }
```

### A simple 3D idea

With `perspective` on the parent, you can rotate in 3D, as in a card flip:

```html
<div class="scene">
  <div class="card">
    <div class="face">Front</div>
    <div class="face back">Back</div>
  </div>
</div>
```

```css
.scene { perspective: 800px; width: 200px; height: 120px; }
.card  { position: relative; height: 100%; transition: transform 0.6s; transform-style: preserve-3d; }
.face  { position: absolute; inset: 0; backface-visibility: hidden; background: lightblue; }
.back  { transform: rotateY(180deg); background: gold; }
.scene:hover .card { transform: rotateY(180deg); }
```

- `preserve-3d` keeps the two faces in the same 3D space as the card.
- `backface-visibility: hidden` hides a face when it is turned away. Without it, you see the front in mirror writing.
- Hover does not exist on a touch screen, so on a real page flip the card with a button.

## Putting them together: a hover card

```html
<div class="card">Hover me</div>
```

```css
.card {
  width: 200px;
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgb(0 0 0 / 15%);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 24px rgb(0 0 0 / 20%);
}
```

The card lifts up and its shadow deepens smoothly, which feels responsive.

## Why `transform` is the best way to move things

Animating `top`, `left`, `width` or `height` forces the browser to **recalculate the layout** of the page for every frame, which can stutter. Animating `transform` and `opacity` is much cheaper, because the browser can do it on the graphics processor without re-laying out the page. So for smooth motion:

- Move things with **`transform: translate()`**, not `top` and `left`.
- Fade with **`opacity`**.
- Resize with **`transform: scale()`** when you can.

## Be kind to your users

Some people feel sick from large movements. Respect their system setting:

```css
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; }
}
```

This is the strict version. A gentler one keeps colour and opacity fades and removes only the movement.

Also, keep transitions **short** (about 0.15 to 0.4 seconds). Slow effects make a site feel sluggish.

## Common mistakes

- **Putting `transition` only on `:hover`.** The effect then plays on the way in, but snaps back instantly. Put it on the base state.
- **Transitioning `display` without `allow-discrete`,** so the element disappears before the fade is seen.
- **Animating `width`, `height`, `top` or `left`** instead of `transform`.
- **Expecting a transform to move other elements.** It does not affect layout.
- **Overwriting `transform`** when you add a second one, instead of combining them in one line.
- **Hiding information behind hover effects.**
- **Long delays.** Anything over half a second feels slow for interface feedback.

## Check yourself

1. You want a button to grow slightly when hovered, smoothly in 200 milliseconds. Which two rules do you write, and on which selectors?
2. Your card fades in smoothly on hover but snaps back at once. What did you do?
3. A panel fades in from `display: none`. Which two features do you need?
4. An element has `transform: rotate(10deg)`, and a hover rule adds `transform: scale(1.1)`. What happens on hover?

## Answers

1. `.button { transition: transform 200ms ease; }` and `.button:hover { transform: scale(1.05); }`.
2. You wrote the `transition` in the `:hover` rule. Move it to the normal rule, so that it works in both directions.
3. `allow-discrete` in the transition of `display`, and `@starting-style` for the first value of the fade-in.
4. The rotation is lost, because the new `transform` **replaces** the old one. Write `transform: rotate(10deg) scale(1.1)`.
