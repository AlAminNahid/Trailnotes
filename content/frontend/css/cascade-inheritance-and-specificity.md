---
title: Cascade, inheritance and specificity
reviewed: 2026-12-30
reviewEveryMonths: 12
---

When many CSS rules try to style the same element, the browser must decide **which one wins**. Three ideas decide it: the **cascade** (the overall order of importance), **specificity** (how precise a selector is), and **inheritance** (how some styles pass down from parent to child). This is the topic that explains most "why is my CSS not working?" moments.

## Think of a school with many rule-makers

A student gets instructions from the government, the school, the teacher and a parent. Usually, a more personal and more specific instruction (the teacher saying "sit here today") beats a general one (the school saying "sit anywhere"). If two instructions are equally specific, the **latest** one wins. And some things, like language and good manners, simply pass down from parent to child without anyone saying so.

CSS works in a similar way.

## Part 1: The cascade

When two rules conflict, the browser compares them in this order:

1. **Importance.** A declaration marked `!important` beats a normal one. (Avoid it.)
2. **Inline styles.** A `style="..."` attribute beats the style sheets.
3. **Layers.** If the project uses `@layer`, a later layer beats an earlier one, and styles outside every layer beat them all. (See *Modern CSS*. Until you use layers, skip this step.)
4. **Specificity.** The rule with the more specific selector wins.
5. **Order.** If everything above is equal, the rule that comes **last** wins.

The browser stops at the first step that gives a winner. Most of your daily work happens in steps 4 and 5.

Your own styles also beat the browser's built-in ones, however weak your selector is. That is why a plain `h1 { }` can change the default heading.

The simplest case is order:

```css
p { color: red; }
p { color: blue; }   /* later rule wins: paragraphs are blue */
```

## Part 2: Specificity

Every selector has a **weight**. Think of it as three counters, from strongest to weakest:

| Counter | What counts | Examples |
| --- | --- | --- |
| **ID** | Each `#id` | `#header` |
| **Class** | Each `.class`, `[attribute]` and `:pseudo-class` | `.card`, `[type="text"]`, `:hover` |
| **Type** | Each element name and `::pseudo-element` | `p`, `div`, `::before` |

Write the score as three numbers (IDs, classes, types) and compare them **from left to right**:

| Selector | Score |
| --- | --- |
| `p` | 0, 0, 1 |
| `.note` | 0, 1, 0 |
| `p.note` | 0, 1, 1 |
| `#intro` | 1, 0, 0 |
| `#intro p.note` | 1, 1, 2 |
| `nav ul li a` | 0, 0, 4 |

A higher number in an earlier column always wins. So **one ID beats any number of classes**, and **one class beats any number of element names**. (11 types are still weaker than 1 class.)

```html
<p id="intro" class="note">Hello</p>
```

```css
p        { color: red; }      /* 0,0,1 */
.note    { color: green; }    /* 0,1,0 */
#intro   { color: blue; }     /* 1,0,0  <- wins: the paragraph is blue */
```

Other things to know:

- The universal selector `*` and combinators (`>`, `+`, a space) add **nothing**.
- A style written **inline** (`style="..."`) beats any selector in a style sheet.
- `:where(...)` adds zero. `:is(...)` and `:not(...)` count as their most specific argument.
- **Order only matters when scores are equal.**

### Fighting specificity: the right way

If a rule will not apply, DevTools shows it crossed out and tells you what beat it. Then:

- Make your selector **a little more specific** (add a class), or
- **Reorder** your rules, or
- Remove the unnecessary strong selector (such as an ID) that is causing the trouble.

Avoid solving it with **`!important`**:

```css
p { color: red !important; }   /* beats nearly everything, so it is hard to override later */
```

It makes later changes harder, because the only way to beat `!important` is another `!important`. Keep it for rare cases, such as a utility class that must always win.

## Part 3: Inheritance

Some properties are **passed down** from a parent element to its children automatically. If you set `color` on the `body`, every paragraph inside it gets the same colour, unless something overrides it.

```html
<body>
  <article>
    <p>Hello <em>there</em></p>
  </article>
</body>
```

```css
body { color: darkgreen; font-family: Arial, sans-serif; }
```

The `<p>` and `<em>` are both dark green and in Arial, with no extra rules.

**Properties that inherit** are mostly about text: `color`, `font-family`, `font-size`, `font-weight`, `font-style`, `line-height`, `text-align`, `letter-spacing`, `visibility`, `cursor`, `list-style`.

**Properties that do not inherit** are mostly about boxes and layout: `margin`, `padding`, `border`, `background`, `width`, `height`, `display`, `position`, `overflow`.

This makes sense: if a `div` has a red border, you do not want every paragraph inside it to get its own red border.

### Controlling inheritance

Four special keywords work on any property:

| Keyword | Meaning |
| --- | --- |
| `inherit` | Take the value from the parent, even for properties that normally do not inherit |
| `initial` | Reset to the CSS default value |
| `unset` | Inherit if the property normally inherits, otherwise reset to initial |
| `revert` | Go back to what the browser's own default style sheet says |

```css
.box { border: 2px solid red; }
.box p { border: inherit; }       /* the paragraph copies its parent's border */
a { color: inherit; }             /* links take the colour of the text around them */
```

`color: inherit` on links is a handy trick for menus and buttons.

## All three together

```html
<div class="card">
  <p class="title">Hello</p>
</div>
```

```css
.card  { color: gray; font-size: 20px; }     /* both inherit down to p */
p      { color: black; }                      /* 0,0,1 */
.title { color: crimson; }                    /* 0,1,0 beats p */
```

The paragraph is **crimson** (the specificity of `.title` beats `p`, which beat the inherited grey), and **20px** (inherited from `.card`, since no rule sets its size).

## A useful order for debugging

1. Open DevTools and select the element.
2. In the Styles panel, find your rule. Is it crossed out?
3. If so, look at which rule is **not** crossed out. Compare its specificity and its position in the file.
4. Check the **Computed** tab to see the final value of any property and where it came from.

## Common mistakes

- **Using `!important` to win.** It creates a harder fight later.
- **Using IDs for styling,** which creates scores that are hard to beat.
- **Writing deeply nested selectors** (`#page .main ul li a`) and then being unable to override them.
- **Assuming everything inherits.** Setting a `border` on a parent does not border the children.
- **Forgetting order.** A rule placed above another with the same score loses.
- **Not seeing a stylesheet that loads later** and overrides yours.

## Check yourself

1. An element has `p.note` (0,1,1) and `#intro` (1,0,0) both setting `color`. Which colour is used, and does the order of the two rules in the file change the answer?
2. What is the score of `nav .menu a:hover`?
3. You set `border: 1px solid red` on a `<div>`. Do the paragraphs inside get a border? What if you set `color: red`?
4. A `.button` rule in no layer and a `#save` rule inside `@layer components` disagree. Which one wins?

## Answers

1. The colour from `#intro`. One ID beats any number of classes. The order does not matter, because it counts only when the scores are equal.
2. (0, 2, 2): two in the class column (`.menu` and `:hover`) and two types (`nav` and `a`).
3. No border, because `border` does not inherit. The text does become red, because `color` inherits.
4. The `.button` rule. Styles outside every layer beat layered styles, and this is decided **before** specificity.
