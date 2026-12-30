---
title: Animations
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A CSS **animation** plays a **sequence of style changes** by itself, with no hover or click needed. You describe the steps with **keyframes**, then attach them to an element. Use animations for loading spinners, attention-grabbing pulses, fade-ins when a page loads, and anything that moves on its own.

## Think of a flip book

A flip book is a series of pictures, and when you flick through them, the drawing moves. CSS animation is the same: you define a few **key pictures** (the keyframes), and the browser draws all the frames in between.

## Transition or animation?

| | Transition | Animation |
| --- | --- | --- |
| **Starts when** | A property **changes** (hover, class added) | It can start **by itself** (page load) |
| **Steps** | Just two: start and end | **Many** steps (keyframes) |
| **Repeats** | No | Yes, even forever |
| **Control** | Simple | Detailed: direction, delay, count |

If you only need "smoothly change from A to B when something happens", use a transition. For anything more complex, or anything that runs by itself, use an animation.

## Step 1: define the keyframes

```css
@keyframes fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
```

`@keyframes` gives the animation a **name** and lists its steps. You can use `from` and `to`, or percentages for more steps:

```css
@keyframes bounce {
  0%   { transform: translateY(0); }
  50%  { transform: translateY(-30px); }
  100% { transform: translateY(0); }
}
```

## Step 2: attach it to an element

```css
.box {
  animation-name: bounce;
  animation-duration: 1s;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}
```

Or in the shorthand:

```css
.box { animation: bounce 1s ease-in-out infinite; }
```

The shorthand order is: name, duration, timing function, delay, iteration count, direction, fill mode. Two times are read as duration first, then delay.

## The animation properties

| Property | What it controls | Values |
| --- | --- | --- |
| `animation-name` | Which `@keyframes` to use | The name you chose |
| `animation-duration` | Length of one cycle | `2s`, `500ms` |
| `animation-timing-function` | The speed curve | `linear`, `ease`, `ease-in-out`, `steps(4)` |
| `animation-delay` | Wait before starting | `1s` |
| `animation-iteration-count` | How many times | `1`, `3`, `infinite` |
| `animation-direction` | Which way it plays | `normal`, `reverse`, `alternate` |
| `animation-fill-mode` | What styles apply before and after | `none`, `forwards`, `backwards`, `both` |
| `animation-play-state` | Running or paused | `running`, `paused` |

### Direction: `alternate`

With `alternate`, the animation plays forward, then backward, which makes a smooth back-and-forth with no jump:

```css
.pulse { animation: grow 1s ease-in-out infinite alternate; }

@keyframes grow {
  from { transform: scale(1); }
  to   { transform: scale(1.15); }
}
```

### Fill mode: what happens after it ends

By default, once an animation finishes, the element **snaps back** to its normal style. To keep the final state, use `forwards`:

```css
.message {
  opacity: 0;                              /* the normal style */
  animation: fade-in 0.6s ease forwards;   /* ends at opacity 1 and stays there */
}
```

**A trap:** here the normal style is invisible, and only the animation reveals the message. If the animation never runs, for example because reduced motion turned it off, **the message stays invisible for ever**. For an entrance, the safer way is to leave the element visible and put the hidden state only in the keyframes:

```css
.message { animation: fade-in 0.6s ease both; }   /* no animation? The message is simply visible */
```

Use `forwards` for effects where the page still makes sense if the animation never plays.

`backwards` applies the first keyframe during the delay. `both` does both.

## Common animations

### A loading spinner

```html
<div role="status">
  <div class="spinner"></div>
  <span class="visually-hidden">Loading…</span>
</div>
```

```css
.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #ddd;
  border-top-color: royalblue;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* hidden from the eye, but still read by screen readers */
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

`to` alone is enough, because the start is the element's normal state.

### A fade and slide in

```css
.hero-title {
  animation: slide-up 0.8s ease-out both;
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

### Stepped movement (sprites and typing)

`steps(n)` jumps in discrete steps instead of smoothly, which is useful for sprite sheets and blinking cursors:

```css
.cursor { animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
```

## Performance and good taste

- Animate **`transform` and `opacity`** wherever possible. They are the cheapest. Animating `width`, `height`, `top` or `left` makes the browser redo the layout every frame.
- **Do not animate too many things at once.** It distracts and can slow down older phones.
- Make animations **meaningful**: guide attention, show progress, confirm an action. Skip animations that exist only to show off.
- Keep interface animations **short**. Looping ones should be subtle.

## Accessibility

Movement can cause real discomfort, dizziness or seizures for some people.

- **Respect reduced motion:**

```css
@media (prefers-reduced-motion: reduce) {
  .spinner, .pulse, .hero-title {
    animation: none;
  }
}
```

- **Never flash more than three times per second.**
- **Give users a way to pause** anything that moves for a long time and carries information.
- A spinner should come with a text label (visible or visually hidden, inside an element with `role="status"`), because the movement alone tells screen reader users nothing.

## Hooking into JavaScript

JavaScript can listen to animation events, such as `animationend`, to remove an element or start the next step:

```js
const box = document.querySelector(".message");
box.addEventListener("animationend", () => {
  console.log("The animation has finished");
});
```

## Common mistakes

- **Misspelling the name** so that `animation-name` does not match `@keyframes`. Nothing happens, with no error.
- **Forgetting the duration.** The default is `0s`, so nothing visible plays.
- **Expecting the final state to stay,** when the normal style is different and there is no `forwards`.
- **Relying on `display` in keyframes.** Not every browser supports it there yet. To fade something in or out of `display: none`, use a transition (see *Transitions and transforms*).
- **Hiding content until an animation reveals it.** If the animation is switched off, the content never appears.
- **Animating layout properties** and wondering why it is janky.
- **Ignoring reduced motion.**
- **Infinite animations on large areas of the page,** which are tiring.

## Check yourself

1. A banner should fade in once when the page loads and stay visible. Which animation properties would you set to make it end at full opacity?
2. The banner has `opacity: 0` and the animation uses `forwards`. A visitor has asked for reduced motion, and you turn animations off. What do they see?
3. Your animation has a name, keyframes and `infinite`, but nothing moves. What is probably missing?

## Answers

1. Leave the banner's normal opacity at 1, and write `animation: fade-in 0.6s ease both` with keyframes that start at `opacity: 0`. It runs once by default and ends in the normal, visible state.
2. **Nothing.** The banner stays at `opacity: 0`. This is why the hidden state should be only in the keyframes.
3. The duration. The default is `0s`, so there is nothing to see.
