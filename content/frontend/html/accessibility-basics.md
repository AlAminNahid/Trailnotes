---
title: Accessibility basics
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Accessibility** (often shortened to **a11y**) means building pages that **everyone can use**, including people who are blind, have low vision, cannot use a mouse, are deaf, or have difficulty reading or concentrating. Much of it comes simply from writing good HTML.

## Think of a building with a ramp

A building with only steps shuts out wheelchair users, but a ramp also helps parents with prams and people carrying boxes. Web accessibility works like that. A page that works with a keyboard and a screen reader also works better on a phone, in bright sunlight, on a slow connection and for everyone who is tired or in a hurry.

## Who it helps

About **one in six people** in the world lives with a significant disability (a World Health Organization estimate). On top of that, many people have **temporary or situational** limits: a broken arm, glare on a screen, a noisy train, a crowded bus.

Examples of how people use the web:

- **Screen readers** read the page aloud (VoiceOver on Apple devices, NVDA and JAWS on Windows, TalkBack on Android).
- **Keyboard only,** or with switches and voice control, instead of a mouse.
- **Zoom or large text,** for low vision.
- **High contrast** settings, or colour blindness.
- **Captions,** for people who cannot hear the audio.

It is also often a **legal requirement**, and good for business: more people can use your product.

## The most important habit: use the right HTML

The next eleven points cover most of what a beginner needs.

### 1. Set the page language

```html
<html lang="en">
```

A screen reader uses it to choose the correct pronunciation. If a part of the page is in another language, mark it: `<span lang="hi">नमस्ते</span>`.

### 2. Use proper headings and landmarks

- One `<h1>`, then `<h2>` and `<h3>` in order. Screen reader users often move from heading to heading to scan.
- Use `<header>`, `<nav>`, `<main>`, `<aside>` and `<footer>` (see *Semantic HTML*), so users can jump straight to the part they want.

### 3. Give images alternative text

```html
<img src="chart.png" alt="Sales rose from 20 to 35 percent between 2024 and 2026" />
<img src="divider.png" alt="" />       <!-- decorative: empty alt, so it is skipped -->
```

### 4. Label every form field

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" />
```

Not a placeholder. A visible label. Group related radio buttons with `<fieldset>` and `<legend>`. Error messages should say **what is wrong and how to fix it** ("Enter an email like name@example.com"), not just show a red border.

### 5. Write links that make sense on their own

"Read the 2026 annual report" is clear. "Click here" is not.

### 6. Use buttons for actions and links for navigation

A real `<button>` and a real `<a href>` already work with the keyboard and are announced correctly. A clickable `<div>` does not.

### 7. Make everything reachable with the keyboard

Try your page using only **Tab** (move forward), **Shift+Tab** (back), **Enter** and **Space**. You should be able to reach and operate everything, in a sensible order, and always see where you are. Two rules:

- **Never remove the focus outline** (`outline: none`) without giving something equally clear in its place. It shows keyboard users where they are.
- Do not set a positive `tabindex` (such as `tabindex="5"`) to reorder things. Fix the order of the HTML instead.

For long pages, add a **skip link** as the first thing in `<body>`, so keyboard users can skip the menu:

```html
<a class="skip-link" href="#main">Skip to main content</a>
...
<main id="main">...</main>
```

The link is hidden until it receives focus:

```css
.skip-link {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 12px 16px;
  background: white;
  color: black;
  transform: translateY(-200%);     /* moved off the screen */
}

.skip-link:focus { transform: translateY(0); }   /* the first Tab press shows it */
```

Do not hide it with `display: none`, because then the keyboard cannot reach it either.

One more point: a **sticky header can cover the element that has focus**. `scroll-padding-top` on `html`, with the height of the header, keeps the focused element in view.

### 8. Check colour contrast

Text must stand out from its background. The standard (WCAG level AA) asks for a contrast ratio of at least **4.5 to 1** for normal text, and **3 to 1** for large text. Light grey on white is the classic failure. Also, **never use colour alone** to show meaning, such as red for errors. Add text or an icon too.

You can calculate the ratio yourself:

```js
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light + 0.05) / (dark + 0.05)).toFixed(2);
}

console.log(contrast("#000000", "#ffffff"));   // 21.00  (the maximum)
console.log(contrast("#767676", "#ffffff"));   // 4.54   (just passes for normal text)
console.log(contrast("#777777", "#ffffff"));   // 4.48   (just fails)
console.log(contrast("#aaaaaa", "#ffffff"));   // 2.32   (fails clearly)
```

Browser DevTools also show the contrast ratio when you pick a colour.

### 9. Give media alternatives

Captions for video, a transcript for audio, and no content that flashes more than three times a second.

### 10. Make targets big enough

Small buttons are hard to hit for people with shaky hands, and for everybody on a moving bus. WCAG 2.2 asks for at least **24 by 24** CSS pixels, or enough empty space around a smaller target. **44 by 44** is a more comfortable size for the main buttons.

### 11. Respect user settings

Let text be resized, support zoom, and do not lock the page to one screen orientation. Avoid heavy animation for people who have asked for reduced motion.

## The standard: WCAG

The **Web Content Accessibility Guidelines** are the rules that most laws and companies point to. The current version is **WCAG 2.2** (2023), and it has three levels: **A** (the minimum), **AA** (the usual goal) and **AAA** (the strictest). When somebody says "the site must be accessible", they normally mean level AA.

Version 2.2 added some rules that matter every day:

- targets of at least 24 by 24 pixels,
- a focused element must not be completely hidden, for example by a sticky header,
- anything done by dragging must also work with simple clicks or taps,
- logging in must not depend on a memory test or a puzzle, so let people **paste** passwords.

You do not need to learn the whole document. Follow the points above, and look up the rest when you need it.

## ARIA: a last resort

**ARIA** attributes add extra meaning for assistive technology when plain HTML cannot say it. The first rule of ARIA is: **if a native HTML element does the job, use it, and do not add ARIA.** Bad ARIA is worse than none.

A few safe, common uses:

```html
<button aria-label="Close">×</button>              <!-- a name for a button that has only an icon -->
<button aria-expanded="false" aria-controls="menu">Menu</button>   <!-- tells the state of a toggle -->
<svg aria-hidden="true">...</svg>                  <!-- hide a purely decorative graphic -->
<p role="status">Item added to cart.</p>           <!-- a message announced without moving focus -->
```

- `aria-label` gives an element an accessible name.
- `aria-expanded` and `aria-controls` describe a toggle and what it opens.
- `aria-hidden="true"` hides something from assistive technology (never use it on something focusable).
- `role="status"` or `aria-live="polite"` announce changes to a part of the page.

## How to test

1. **Keyboard test.** Unplug your mouse. Can you do everything?
2. **Zoom to 200%.** Does the page still work, with no content cut off?
3. **Run an automated checker,** such as Lighthouse (in Chrome DevTools) or the axe extension. They find many problems quickly, but only **part** of them. Tools cannot judge whether your alt text is useful.
4. **Try a screen reader** for a few minutes: VoiceOver on a Mac (Cmd+F5), NVDA on Windows (free). It teaches more than any article.
5. **Ask real users** whenever you can.

## Common mistakes

- **Missing or meaningless alt text** ("image", "photo1.jpg").
- **Placeholder text instead of labels.**
- **Clickable `<div>` and `<span>` elements.**
- **Removing the focus outline.**
- **Low-contrast text,** and colour as the only signal.
- **A mouse-only menu** (opens on hover, no keyboard way).
- **Adding ARIA everywhere** instead of using the right HTML.
- **Treating accessibility as an add-on at the end.** It is far cheaper to build it in from the start.

## Check yourself

1. A round "X" icon button closes a pop-up. It contains only the icon. What does a screen reader announce, and what do you add to fix it?
2. Why is `<div onclick="save()">Save</div>` a bad button?
3. A designer wants to remove the blue outline that appears around links. What do you answer?
4. What size must a small icon button have at least, according to WCAG 2.2 level AA?

## Answers

1. It says only "button", or reads out the symbol, so the user does not know what it does. Add a name: `<button aria-label="Close">`, and hide the icon itself with `aria-hidden="true"`.
2. You cannot reach it with Tab, Enter and Space do nothing, and a screen reader does not say that it is a button. A real `<button>` does all of this for free.
3. The outline shows keyboard users where they are. You may **replace** it with a style that is just as clear, for example with `:focus-visible`, but not simply remove it.
4. 24 by 24 CSS pixels, or enough free space around it. About 44 by 44 is more comfortable.
