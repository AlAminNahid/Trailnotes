---
title: Debugging layouts with DevTools
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Every developer has layouts that break. The difference between a beginner and an expert is not that the expert makes no mistakes. It is that the expert **looks before changing anything**. The browser can show you exactly which rule won, how big each box is and where the extra space comes from.

## Think of a doctor

A good doctor does not hand out medicine at random. They look at the symptom, examine the patient, find the cause, and only then treat it. Changing CSS values until it "looks right" is handing out random medicine. It may hide the symptom, but the illness is still there.

## The five-step method

1. **Name the symptom.** "The card is too wide", not "the layout is broken".
2. **Find the right element.** Right-click it and choose **Inspect**.
3. **Look at its box and its rules.** What size is it, and which rule says so?
4. **Test one change** in DevTools. Only one, so you know what helped.
5. **Fix it in your file,** and check the page at several widths.

The names below are from Chrome and Edge. Firefox and Safari have the same tools with slightly different names.

## The tools you need

| Tool | Where | What it tells you |
| --- | --- | --- |
| **Styles** | Elements panel | Every rule for the element. Crossed-out lines lost |
| **Computed** | Elements panel | The final value of each property, and the box model picture |
| **Tick boxes** | Next to each line in Styles | Switch a line off and on to see what it does |
| **`grid` and `flex` badges** | Next to elements in the tree | Click one to draw the lines and gaps on the page |
| **`:hov`** | Styles panel | Hold a state such as `:hover` or `:focus` |
| **Device toolbar** | Top of DevTools | Try other screen widths |

Chrome also greys out lines that have **no effect** and explains why. For example, it tells you that `width` does nothing on an inline element. Point at the small information icon to read the reason.

## Symptom 1: my rule does nothing

Select the element and look for your rule in **Styles**.

| What you see | The cause |
| --- | --- |
| The rule is not there | The selector does not match, or the file did not load |
| The line is crossed out | Another rule won. Compare layers, specificity and order |
| A warning triangle next to the line | A typing mistake or a value that is not valid |
| The line is grey | It is valid, but it has no effect here |

## Symptom 2: the page scrolls sideways

Something is wider than the screen. Paste this into the **Console** to find it:

```js
const pageWidth = document.documentElement.clientWidth;

for (const element of document.querySelectorAll("body *")) {
  if (element.getBoundingClientRect().right > pageWidth + 1) {
    console.log(element);
  }
}
```

It lists every element that ends beyond the right edge. Often a whole family appears, so start with the deepest one. (Something inside a scrolling box may be listed too, and that is fine.)

The usual causes and their cures:

| Cause | Cure |
| --- | --- |
| An image that is too wide | `max-width: 100%; height: auto` |
| A fixed `width: 1200px` | `max-width` |
| `width: 100vw` next to a scroll bar | `width: 100%` |
| A long word or web address | `overflow-wrap: anywhere` |
| A grid column with a wide child | `minmax(0, 1fr)` |
| A flex item that will not shrink | `min-width: 0` |

**Do not hide the problem** with `overflow-x: hidden` on the body. The content is then cut off, sticky elements may stop working, and the cause is still there.

## Symptom 3: a strange gap

Point at the elements in the tree. The browser paints **margin in orange**, **padding in green** and the **content in blue**. The colour of the gap tells you where it comes from.

- **Orange:** a margin. Browsers give headings, paragraphs, lists and the `body` margins of their own.
- **A few pixels below an image:** the image is inline and sits on the line of text. Use `img { display: block; }`.
- **A gap between inline-block items:** the space in your HTML. Use Flexbox.
- **A margin that seems to leave its parent:** the margin of the first child collapsed through the parent. Give the parent `display: flow-root` or some padding.

## Symptom 4: an element is in the wrong place

- **Absolute:** which ancestor is positioned? If none is, the element uses the page.
- **Sticky:** does it have a `top` value? Does an ancestor have `overflow`? Is the parent tall enough?
- **Fixed, but it scrolls away:** does an ancestor have a `transform`?
- **`z-index` has no effect:** is the element positioned, or a flex or grid item? Is it caught inside the stacking context of its parent?

## Symptom 5: `height: 100%` does nothing

A percentage needs something to be a percentage **of**. If the parent has no fixed height, there is nothing to calculate. Use `min-height: 100dvh` for a full screen, or let Grid or Flexbox stretch the element.

## A quick helper: outline everything

```css
* { outline: 1px solid red; }
```

Now you see every box. Use `outline` and not `border`, because an outline takes up **no space** and does not change the layout you are examining. Remove it when you are done.

## A worked example

A card sticks out of its column on a phone:

```html
<div class="column">
  <div class="card">Sale ends today</div>
</div>
```

```css
.column { width: 300px; }
.card   { width: 100%; padding: 20px; border: 1px solid #ccc; }
```

1. **Symptom:** the card is wider than its column.
2. **Look:** the box model picture shows a content width of 300, with 20 of padding and 1 of border on each side. In total that is **342px**.
3. **Cause:** with the default `content-box`, padding and border are added to the 100%.
4. **Test:** tick on `box-sizing: border-box`. The card is now 300px.
5. **Fix:** put the `border-box` reset at the top of the style sheet, so the problem never comes back. Here, the `width: 100%` was not needed at all, because a block fills its parent by itself.

## From experience

- **If you do not know why a fix works, you are not finished.** It will break again.
- **Make it smaller.** Delete half of the page in DevTools. Is the problem still there? Go on until only the cause is left.
- **Look at the parent.** In Flexbox and Grid, the cause is very often one level up.
- **The browser is following rules.** It is not being random. Something told it to do this, and you can find out what.

## Common mistakes

- **Changing five things at once,** so you do not know which one helped.
- **Adding `!important`** without looking at which rule won.
- **Moving things with negative margins** until they seem right on your own screen.
- **Losing your work.** Changes in DevTools disappear when you reload. Copy them into your file.
- **Testing at one width only.**

## Check yourself

1. Your rule is in the Styles panel, but it is crossed out. What does that mean, and what do you look for?
2. The page scrolls sideways on a phone. Why is `overflow-x: hidden` on the body a poor answer?
3. There is a gap of a few pixels below an image in a card. The margins and padding are zero. What is it?
4. Why use `outline` and not `border` to see all the boxes?

## Answers

1. The rule matches, but another one won. Find the line for the same property that is **not** crossed out, and compare layers, specificity and order.
2. It hides the symptom only. The content that is too wide is cut off, and sticky elements may stop working. Find the wide element and fix it.
3. The image is inline, so it sits on the text line, and the space below the line is kept for letters such as "g". `display: block` removes it.
4. An outline takes up no space, so the layout stays the same. A border changes the sizes that you want to examine.
