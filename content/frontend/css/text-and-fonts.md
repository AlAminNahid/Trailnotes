---
title: Text and fonts
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Most of the web is text, so how text looks decides how easy a page is to read. CSS controls the **font** (the shape of the letters) and the **text** (spacing, alignment and decoration).

## Think of a book designer

A book designer chooses a typeface, the size of the letters, the space between lines, the width of the column, and where the headings go. A cramped page with tiny type is tiring, and a calm, well-spaced page is a pleasure. The same care applies to a web page.

## Choosing the font: `font-family`

```css
body {
  font-family: "Helvetica Neue", Arial, sans-serif;
}
```

You list fonts in order of preference. The browser uses the **first one that is available** on the visitor's device. That is why the list ends with a **generic family**, a safe fallback that always exists:

| Generic family | Look | Example fonts |
| --- | --- | --- |
| `serif` | Small strokes on the letters, traditional | Times New Roman, Georgia |
| `sans-serif` | Clean, no strokes | Arial, Helvetica, Roboto |
| `monospace` | Every letter the same width | Courier New, Consolas |
| `cursive` | Handwriting style | |
| `system-ui` | The device's own interface font | San Francisco, Segoe UI |

Put font names with **spaces** in quotes (`"Times New Roman"`). Always end with a generic family.

### Web fonts

Fonts you have on your own laptop may not exist on your visitors' devices. To use a special font everywhere, load it as a **web font**.

**1. Google Fonts** (the easy way). Choose a font on fonts.google.com, and copy the `<link>` it gives you into the `<head>`:

```html
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;700&display=swap" rel="stylesheet" />
```

```css
body { font-family: "Poppins", sans-serif; }
```

**2. Your own font files** with `@font-face`:

```css
@font-face {
  font-family: "MyFont";
  src: url("fonts/myfont.woff2") format("woff2");
  font-display: swap;
}
```

`font-display: swap` shows text in a fallback font immediately and swaps when the web font arrives, so readers never face invisible text. Use the `woff2` format, which is small and widely supported. Hosting the files yourself avoids an extra request to another company's server. Load only the weights you really use, because fonts are heavy.

## Size, weight and style

```css
p {
  font-size: 1.125rem;     /* 18px if the user's browser size is the usual 16px */
  font-weight: 400;        /* normal */
  font-style: italic;
}
h1 { font-weight: 700; }   /* bold */
```

- `font-size`: use `rem` (see *CSS units*) so that text respects the reader's own settings.
- `font-weight`: numbers from 100 (thin) to 900 (black). `normal` is 400, and `bold` is 700. Only the weights a font actually has will look different.
- `font-style`: `normal`, `italic`, `oblique`.

## Spacing and layout of text

### `line-height`

The space between lines. It has a large effect on readability.

```css
p { line-height: 1.6; }
```

Use a **unitless number**. `1.6` means "1.6 times the font size", and it adapts automatically when the font size changes. Around **1.4 to 1.7** is comfortable for body text. Headings can be tighter (1.1 to 1.3).

### Others

| Property | Purpose | Example |
| --- | --- | --- |
| `text-align` | Horizontal alignment | `left`, `right`, `center`, `justify` |
| `text-decoration` | Lines on text | `underline`, `line-through`, `none` |
| `text-transform` | Change the case | `uppercase`, `lowercase`, `capitalize` |
| `letter-spacing` | Space between letters | `0.05em` |
| `word-spacing` | Space between words | `4px` |
| `text-indent` | Indent the first line | `2em` |
| `text-shadow` | A shadow behind the letters | `2px 2px 4px rgb(0 0 0 / 30%)` |
| `white-space` | How spaces and wrapping are handled | `nowrap`, `pre` |

```css
a { text-decoration: none; }            /* remove the underline from links */
.title { text-transform: uppercase; letter-spacing: 0.08em; }
```

Be careful when removing underlines from links: without them, people need another clear sign, such as colour **and** a hover style.

## Keep lines a comfortable length

Very long lines are hard to read, because the eye loses its place going back to the start of the next line. Aim for about **45 to 75 characters** per line. The `ch` unit (the width of the character "0") is perfect for this:

```css
article { max-width: 65ch; }
```

## Cutting off long text with "…"

```css
.title {
  white-space: nowrap;      /* do not wrap to a second line */
  overflow: hidden;         /* hide what does not fit */
  text-overflow: ellipsis;  /* show ... at the cut */
}
```

All three are needed, and the element must have a limited width.

## The `font` shorthand

```css
p { font: italic 700 1.25rem/1.5 Georgia, serif; }
```

The order is: style, weight, size/line-height, family. It must include at least the size and the family, and it resets everything it does not mention, so it is easy to get wrong. Beginners can safely use the separate properties.

## A good starting point

```css
body {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 1rem;
  line-height: 1.6;
  color: #222;
}

h1, h2, h3 { line-height: 1.2; }
```

## Common mistakes

- **Tiny text.** Body text under 16px is hard to read on many screens.
- **Fixed pixel sizes everywhere,** which ignore the reader's preferences. Prefer `rem`.
- **No fallback font** or no generic family.
- **Loading too many fonts or weights,** which slows the page.
- **Line height with units** (`line-height: 20px`), which breaks when the font size changes.
- **All-caps paragraphs.** They are slow to read. Use them for short labels only.
- **Centre-aligning long paragraphs.** Left-align body text (in left-to-right languages).
- **Typing the font name wrong,** so the fallback is used and you do not notice.

## Check yourself

1. Why is `line-height: 1.6` usually better than `line-height: 24px`?
2. Why does a `font-family` list end with a word such as `sans-serif`?
3. Which one line of CSS keeps an article comfortable to read on a very wide screen?

## Answers

1. `1.6` is multiplied by the font size of each element, so it still fits when the text gets bigger. `24px` stays the same, and large text would overlap.
2. It is the safety net. If none of the named fonts is on the device, the browser uses its own font of that type.
3. `max-width: 65ch`. It limits the lines to about 65 characters.
