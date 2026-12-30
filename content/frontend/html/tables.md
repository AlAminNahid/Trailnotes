---
title: Tables
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **table** shows data in **rows and columns**, such as a timetable, a price list or a set of exam marks. Use a table when your information is naturally a grid.

## Think of a school timetable

A timetable has rows for each class period and columns for each day. To find "Wednesday, third period" you look along a row and down a column. HTML tables work the same way.

## The basic structure

```html
<table>
  <tr>
    <th>Name</th>
    <th>Subject</th>
    <th>Marks</th>
  </tr>
  <tr>
    <td>Asha</td>
    <td>Maths</td>
    <td>92</td>
  </tr>
  <tr>
    <td>Ravi</td>
    <td>Science</td>
    <td>88</td>
  </tr>
</table>
```

| Element | Meaning |
| --- | --- |
| `<table>` | The whole table |
| `<tr>` | A **t**able **r**ow |
| `<th>` | A **t**able **h**eader cell (bold and centred by default) |
| `<td>` | A **t**able **d**ata cell |

Build a table **row by row**. Each row lists its cells from left to right, and the browser lines the columns up automatically.

By default, a table has no borders. Borders, spacing and colours come from CSS:

```css
table { border-collapse: collapse; }          /* join the borders into single lines */
th, td { border: 1px solid #999; padding: 8px 12px; }
```

## A properly built table

For real pages, add more structure. It makes the table clearer for people who use screen readers, and gives CSS something to grab:

```html
<table>
  <caption>Exam marks, Term 1</caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Maths</th>
      <th scope="col">Science</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Asha</th>
      <td>92</td>
      <td>88</td>
    </tr>
    <tr>
      <th scope="row">Ravi</th>
      <td>75</td>
      <td>90</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <th scope="row">Average</th>
      <td>83.5</td>
      <td>89</td>
    </tr>
  </tfoot>
</table>
```

- `<caption>` is the **title** of the table. Put it first inside `<table>`. It tells users what the table is about.
- `<thead>` holds the header row(s), `<tbody>` holds the main data, and `<tfoot>` holds summary rows such as totals.
- `scope="col"` says the header applies to the column below it, and `scope="row"` says it applies to the row beside it. Screen readers use this to announce, for example, "Asha, Maths, 92".

## Merging cells: `colspan` and `rowspan`

Sometimes one cell must stretch across several columns or rows.

```html
<table>
  <tr>
    <th colspan="2">Contact details</th>   <!-- this cell is two columns wide -->
  </tr>
  <tr>
    <td>Phone</td>
    <td>12345</td>
  </tr>
  <tr>
    <td rowspan="2">Address</td>           <!-- this cell is two rows tall -->
    <td>12 Park Road</td>
  </tr>
  <tr>
    <td>Mumbai</td>                         <!-- the first column is already taken by "Address" -->
  </tr>
</table>
```

- `colspan="2"` makes a cell take the width of two columns.
- `rowspan="2"` makes a cell take the height of two rows. The row below then has one **fewer** cell, because the tall cell already fills that spot.

When merging, count your cells carefully so that every row adds up to the same number of columns.

## When to use a table

Use tables for **tabular data**: information that has meaning along both rows and columns.

Do **not** use tables to lay out a page (for example, to put a menu on the left and content on the right). That was done in the 1990s, but it is hard to maintain, bad for screen readers, and does not adapt to phones. Layout is the job of CSS (Flexbox and Grid), which comes later.

## Tables on small screens

Wide tables are a problem on phones. A common fix is to wrap the table in a scrolling box:

```html
<div class="table-wrapper">
  <table> ... </table>
</div>
```

```css
.table-wrapper { overflow-x: auto; }
```

## Common mistakes

- **Using tables for layout.**
- **Using `<td>` for headings** instead of `<th>`, so assistive tools cannot tell what the headings are.
- **Cells in a row that do not add up** after `colspan` or `rowspan`, which leaves a lopsided table.
- **Forgetting the caption,** so nobody knows what the table is for.
- **Putting a `<tr>` directly in `<table>` and also using `<tbody>`** inconsistently. If you use `<thead>` or `<tbody>`, put **all** rows in the sections.

## Check yourself

1. You have a timetable where "Lunch" stretches across all five day columns. Which attribute do you use, and on which element?
2. What does `scope="col"` do?
3. A friend uses a table to put a menu next to the main text. What do you say?

## Answers

1. `colspan="5"` on the cell that contains "Lunch". That row then needs no other day cells.
2. It says that a `<th>` is the heading of its **column**. A screen reader can then read the right heading with each cell.
3. Tables are for data with rows and columns. For page layout, use CSS Grid or Flexbox. A layout table is confusing for screen readers and hard to fit on a phone.
