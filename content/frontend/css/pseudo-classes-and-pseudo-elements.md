---
title: Pseudo-classes and pseudo-elements
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Pseudo-classes** style an element **when it is in a certain state or position**, such as when the mouse is over it, when it is the first in a list, or when a checkbox is ticked. **Pseudo-elements** style a **part** of an element, such as its first line, or let you add decoration before and after it. Both let you style things that you did not (and could not) give a class to.

## Think of a traffic light and a book page

A traffic light is the same object in different **states**: red, amber, green. You do not build three lights. The state decides how it looks. That is a pseudo-class: the same element, styled by its state.

A book page has a **first line** and a **first letter** that a designer can make fancy, without wrapping them in anything. That is a pseudo-element: a *part* of the element.

## Pseudo-classes: one colon `:`

```css
selector:pseudo-class { ... }
```

### States from user interaction

| Pseudo-class | Matches when... |
| --- | --- |
| `:hover` | The mouse pointer is over the element |
| `:focus` | The element has keyboard focus (for example, a text box being typed in) |
| `:focus-visible` | It has focus **and** the browser thinks a focus ring is helpful (mainly keyboard use) |
| `:active` | The element is being pressed |
| `:visited` / `:link` | A link that has been visited, or has not |
| `:disabled` / `:enabled` | A form control is disabled, or not |
| `:checked` | A checkbox or radio button is ticked |
| `:required` / `:optional` | A form field is required, or not |
| `:invalid` / `:valid` | The field fails or passes validation, **even before the user has typed** |
| `:user-invalid` / `:user-valid` | The same, but only **after** the user has used the field |

```css
a:hover { color: crimson; }

button:hover  { background: #0a58ca; }
button:active { transform: scale(0.98); }

input:focus-visible { outline: 3px solid dodgerblue; }
input:user-invalid { border-color: red; }
input:checked + label { font-weight: bold; }
```

**Why `:user-invalid`?** An empty `required` field is already invalid when the page loads. With `:invalid` the form shouts at people before they have typed anything. `:user-invalid` waits until they have had their turn.

The last line uses the adjacent sibling combinator: "a `label` that comes right after a **checked** input".

**Link order:** when styling all link states, write them in the order **link, visited, hover, active** ("LoVe HAte"). Because they all have the same specificity, later rules win, and this order lets hover and active show properly.

**Keyboard users need `:focus` styles.** Never remove the focus outline without adding another clear one. And do not rely on `:hover` alone, since touch screens have no hover.

### Position and structure

| Pseudo-class | Matches |
| --- | --- |
| `:first-child` / `:last-child` | The first or last child of its parent |
| `:only-child` | An element that is the only child |
| `:nth-child(n)` | The n-th child, with a pattern |
| `:nth-of-type(n)` | The n-th among siblings of the same tag |
| `:empty` | An element with no children and no text |
| `:not(selector)` | Everything that does **not** match the selector |

```css
li:first-child { font-weight: bold; }
li:last-child  { border-bottom: none; }
tr:nth-child(even) { background: #f2f2f2; }     /* striped table rows */
li:not(:last-child) { margin-bottom: 8px; }
```

### The `nth-child` formula

`:nth-child()` accepts a number, a keyword, or a formula `an+b`:

| Written | Matches |
| --- | --- |
| `:nth-child(3)` | Only the 3rd |
| `:nth-child(odd)` | 1st, 3rd, 5th... |
| `:nth-child(even)` | 2nd, 4th, 6th... |
| `:nth-child(3n)` | Every 3rd: 3rd, 6th, 9th... |
| `:nth-child(3n+1)` | 1st, 4th, 7th... |
| `:nth-child(n+4)` | The 4th and everything after it |

## Pseudo-elements: two colons `::`

```css
selector::pseudo-element { ... }
```

| Pseudo-element | What it styles |
| --- | --- |
| `::before` | Generated content inserted **before** the element's content |
| `::after` | Generated content inserted **after** the element's content |
| `::first-line` | The first line of a block of text |
| `::first-letter` | The first letter (drop caps) |
| `::placeholder` | The grey hint text of an input |
| `::selection` | Text the user has highlighted |
| `::marker` | The bullet or number of a list item |

### `::before` and `::after`

These create a small **extra box** next to the element's content, with **no extra HTML**. They **require** the `content` property, even if it is empty (`content: ""`).

```css
.required::after {
  content: " *";
  color: crimson;
}

.quote::before {
  content: "\201C";        /* an opening curly quote */
  font-size: 2rem;
}

.badge::before {
  content: "";
  display: inline-block;
  width: 8px; height: 8px;
  background: limegreen;
  border-radius: 50%;
  margin-right: 6px;
}
```

You will see them everywhere, for icons, decorative lines, tooltips, "clear" tricks, and shapes. They can also be positioned with `position: absolute`.

**Important:** content created by CSS is **not reliable for accessibility or copying**, and it cannot be selected or searched on the page. Use it for decoration only, and never put essential information in `content`.

### Others

```css
p::first-letter { font-size: 2.5em; float: left; margin-right: 6px; }
input::placeholder { color: #888; }
::selection { background: gold; color: black; }
li::marker { color: tomato; }
```

## Pseudo-classes against pseudo-elements

| | Pseudo-class | Pseudo-element |
| --- | --- | --- |
| **Colons** | One: `:hover` | Two: `::before` |
| **Styles** | The **whole element**, in a certain state or place | A **part** of the element, or generated content |
| **Examples** | `:hover`, `:nth-child(2)`, `:checked` | `::before`, `::first-line`, `::placeholder` |

Older code also writes pseudo-elements with one colon (`:before`), which still works, but the two-colon form is the modern style.

## Combining them

```css
.card:hover::after { opacity: 1; }                 /* a hint that appears on hover */
.menu li:not(:last-child)::after { content: "|"; } /* a divider between items */
button:disabled { opacity: 0.5; cursor: not-allowed; }
```

## Common mistakes

- **Forgetting `content`** on `::before` or `::after`, so nothing appears.
- **Using `:hover` as the only way to reach something,** which fails on touch devices and for keyboard users.
- **Removing focus outlines** (`:focus { outline: none; }`).
- **Mixing up `:nth-child` and `:nth-of-type`.** The first counts all children, and the second counts only the same tag.
- **Wrong link state order,** so hover never shows.
- **Putting meaningful text in `::before`.**
- **Using one colon and two colons wrongly:** a state uses one, a part uses two.

## Check yourself

1. You want every second row of a table to have a grey background. Which pseudo-class would you use?
2. Your `::before` rule has a size and a colour, but nothing appears. What is missing?
3. Why is `:user-invalid` kinder than `:invalid`?
4. Which items does `li:nth-child(3n+1)` match in a list of eight?

## Answers

1. `tr:nth-child(even)` (or `odd`, to start with the first row).
2. The `content` property. Even an empty box needs `content: ""`. An empty box also needs `display: block` or `inline-block` before a width and height work.
3. `:invalid` matches an empty required field as soon as the page loads. `:user-invalid` waits until the user has used the field.
4. The 1st, 4th and 7th.
