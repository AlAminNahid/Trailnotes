---
title: Text content
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Most of a web page is text, and HTML has a set of elements for the different **kinds** of text: headings, paragraphs, emphasis, quotes, code and more. Choosing the right element tells the browser, search engines and screen readers what each piece of text **means**.

## Think of a school textbook

A textbook has a title, chapter headings, smaller section headings, paragraphs, bold keywords, quotes in boxes, and code or formulas set apart. You can tell what each piece is from its role. HTML gives web pages the same vocabulary.

## Headings: `<h1>` to `<h6>`

Headings give a page its outline. `<h1>` is the most important, and `<h6>` the least.

```html
<h1>Healthy Eating</h1>
  <h2>Fruits</h2>
    <h3>Citrus fruits</h3>
  <h2>Vegetables</h2>
```

Rules of good practice:

- Use **one `<h1>` per page**, for the main title.
- **Do not skip levels.** Go from `h2` to `h3`, not from `h2` to `h5`.
- Choose a heading by its **importance**, not by its size. Size can be changed later with CSS. If you want big text that is not a heading, use CSS.

Screen reader users often jump from heading to heading to scan a page, and search engines use headings to understand it, so a clean outline helps real people.

## Paragraphs: `<p>`

```html
<p>This is a paragraph. It can be as long as you like.</p>
<p>This is a second paragraph. The browser puts space between paragraphs.</p>
```

Each `<p>` starts on a new line with space around it. Do not use empty paragraphs to create gaps. Spacing is a job for CSS.

## Line breaks and dividers

- `<br>` is a **line break**. Use it only when a break is part of the content, such as lines of a poem or an address.
- `<hr>` draws a **horizontal rule**, a line that marks a change of topic.

```html
<p>
  221B Baker Street<br />
  London
</p>
<hr />
```

## Bold, italic and friends

HTML has elements for emphasis. Prefer the ones that carry **meaning**.

| Element | Meaning | Looks like (by default) |
| --- | --- | --- |
| `<strong>` | Strong importance | **bold** |
| `<em>` | Emphasis, a stress in the voice | *italic* |
| `<b>` | Bold only for looks, with no extra importance (such as a keyword) | **bold** |
| `<i>` | Italic only for looks (a technical term, a thought) | *italic* |
| `<mark>` | Highlighted, as if with a marker pen | highlighted |
| `<small>` | Side comments, small print | smaller |
| `<del>` | Deleted text | ~~struck through~~ |
| `<ins>` | Inserted text | underlined |
| `<sub>` | Subscript, like the 2 in the formula for water, H₂O | lowered |
| `<sup>` | Superscript, like the 2 in square metres, m² | raised |

```html
<p>
  <strong>Warning:</strong> do not touch. Water is H<sub>2</sub>O and
  <em>really</em> important. The area is 5 m<sup>2</sup>.
</p>
```

`<strong>` and `<b>` look the same, but a screen reader may read `<strong>` with a stronger voice. When you mean "this is important", use `<strong>`. When you only want a different look, use CSS.

## Quotes

```html
<blockquote cite="https://example.com/speech">
  <p>The only way to do great work is to love what you do.</p>
</blockquote>

<p>She said <q>see you tomorrow</q> and left.</p>
```

- `<blockquote>` is a **long quote** shown as its own block, usually indented.
- `<q>` is a **short quote** inside a sentence. The browser adds the quotation marks for you.

Other useful ones: `<abbr title="HyperText Markup Language">HTML</abbr>` shows the full meaning on hover, and `<cite>` marks the title of a work.

## Code and preformatted text

```html
<p>Use the <code>console.log()</code> function to print.</p>

<pre>
function hello() {
    return "hi";
}
</pre>
```

- `<code>` marks a short piece of computer code, usually in a monospaced font.
- `<pre>` keeps **spaces and line breaks exactly as typed**, which normal HTML does not. Put `<code>` inside `<pre>` for a block of code.

## Special characters (entities)

Some characters are part of HTML itself, so you cannot type them directly. For example, `<` would be mistaken for the start of a tag. Write them as **entities**:

| You want | Type |
| --- | --- |
| `<` | `&lt;` |
| `>` | `&gt;` |
| `&` | `&amp;` |
| `"` | `&quot;` |
| A space that never breaks across lines | `&nbsp;` |
| © | `&copy;` |

```html
<p>To write a paragraph, use &lt;p&gt;. Copyright &copy; 2026.</p>
```

This shows as: To write a paragraph, use `<p>`. Copyright © 2026. Do not use many `&nbsp;` to push things around, because spacing belongs to CSS.

## Sample text with Emmet

While building a page, you often need placeholder text. In VS Code, type `lorem` and press **Tab** to fill in sample words, or `p*3` then Tab to make three paragraphs.

## Common mistakes

- **Choosing a heading for its size** instead of its meaning.
- **More than one `<h1>`,** or jumping from `h1` straight to `h4`.
- **Using `<br>` repeatedly** to create space between blocks. Use separate paragraphs and CSS spacing.
- **Typing extra spaces** and expecting them to show. Browsers collapse them (use `<pre>` if you need them).
- **Typing `<` or `&` in text** without the entity, which can break the markup.
- **Using `<b>` and `<i>`** everywhere, when `<strong>` and `<em>` say what you really mean.

## Check yourself

1. You write `<h4>` because you like the size of the text. What should you do instead, and why?
2. When do you use `<strong>`, and when only CSS `font-weight: bold`?
3. You type ten spaces between two words, but the page shows one. Why?
4. How do you show the text `<br>` on a page?

## Answers

1. Choose the heading by its **level** in the outline, and set the size with CSS. Screen readers and search engines use the levels to understand the page, so a skipped level is confusing.
2. Use `<strong>` when the text is **important**, such as a warning. Use CSS when you only want it to look bold.
3. HTML joins several spaces and line breaks into one space. Use CSS for spacing, or `<pre>` when the exact spaces matter.
4. Write `&lt;br&gt;`. The entities stop the browser from reading it as a tag.
