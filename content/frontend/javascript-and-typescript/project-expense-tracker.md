---
title: 'Project: expense tracker'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The last project of this group is a small but complete app: you write down what you spend and see where your money goes. It has several files, checked data and even a few **tests**. This is how real projects look.

## What it does

- Enter an expense: what, how much, which category and when.
- See all expenses of one month, the newest first.
- See the sum of the month and a bar for every category.
- Delete an expense.
- Everything is still there after a reload.

## What you practise

Modules, `Omit`, `Record`, `as const`, type guards, `reduce`, forms, money in cents, and automatic tests.

## Plan first

The most important decision is **what belongs in which file**:

| File | Job | Knows the page? |
| --- | --- | --- |
| `types.ts` | What an expense looks like | No |
| `calculate.ts` | Sums and sorting | No |
| `storage.ts` | Saving and loading | No |
| `main.ts` | Page and events | **Yes** |

Only one file knows the page. The others are pure logic, and so you can test them without a browser.

## Build it step by step

1. Set up the project with Vite and TypeScript, as in the to-do list. Run `npm pkg set type=module`, and take the `tsconfig.json` from *TypeScript in a real project*.
2. Write `types.ts`.
3. Write `calculate.ts` **and the tests** for it. Only go on when they pass.
4. Write `storage.ts`.
5. Write the HTML, the CSS and `main.ts`.

## Hints

- A date as a text such as `"2026-12-30"` is practical. You can sort it, and the month is simply the first seven characters: `"2026-12"`.
- `"4.50"` from the form becomes cents with `Math.round(Number(text) * 100)`.
- `Intl.NumberFormat` writes money in the way that people in a country expect it.

## One solution

`src/types.ts`:

```ts
// src/types.ts
export const categories = ["Food", "Home", "Travel", "Fun"] as const;
export type Category = (typeof categories)[number];

export type Expense = {
  id: string;
  text: string;
  cents: number;
  category: Category;
  date: string; // for example 2026-12-30
};

export type NewExpense = Omit<Expense, "id">;

export function isCategory(value: unknown): value is Category {
  return categories.some((category) => category === value);
}

export function isExpense(value: unknown): value is Expense {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "text" in value &&
    typeof value.text === "string" &&
    "cents" in value &&
    typeof value.cents === "number" &&
    "category" in value &&
    isCategory(value.category) &&
    "date" in value &&
    typeof value.date === "string"
  );
}
```

`src/calculate.ts`:

```ts
// src/calculate.ts
import type { Category, Expense } from "./types.ts";

export function inMonth(expenses: Expense[], month: string): Expense[] {
  return expenses
    .filter((expense) => expense.date.startsWith(month))
    .toSorted((a, b) => b.date.localeCompare(a.date));
}

export function sum(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.cents, 0);
}

export function sumByCategory(expenses: Expense[]): Record<Category, number> {
  const result: Record<Category, number> = { Food: 0, Home: 0, Travel: 0, Fun: 0 };
  for (const expense of expenses) {
    result[expense.category] += expense.cents;
  }
  return result;
}
```

`src/calculate.test.ts`:

```ts
// src/calculate.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { inMonth, sum, sumByCategory } from "./calculate.ts";
import type { Expense } from "./types.ts";

const expenses: Expense[] = [
  { id: "1", text: "Bread", cents: 350, category: "Food", date: "2026-12-01" },
  { id: "2", text: "Cinema", cents: 1200, category: "Fun", date: "2026-12-24" },
  { id: "3", text: "Train", cents: 2500, category: "Travel", date: "2026-11-30" },
];

test("shows only one month, the newest first", () => {
  const ids = inMonth(expenses, "2026-12").map((expense) => expense.id);
  assert.deepEqual(ids, ["2", "1"]);
});

test("adds up the cents", () => {
  assert.equal(sum(expenses), 4050);
  assert.equal(sum([]), 0);
});

test("adds up each category", () => {
  assert.deepEqual(sumByCategory(expenses), { Food: 350, Home: 0, Travel: 2500, Fun: 1200 });
});
```

A **test** is a small program that checks another one: "If I give you this, that must come out." Node.js has everything for it already. Run:

```bash
node --test
```

If you change something later, run the tests again, and in one second you know whether everything still works. (For the types in this file, run `npm install -D @types/node` and write `"types": ["vite/client", "node"]` in your `tsconfig.json`.)

`src/storage.ts`:

```ts
// src/storage.ts
import { isExpense, type Expense } from "./types.ts";

const KEY = "expenses";

export function load(): Expense[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter(isExpense) : [];
  } catch {
    return [];
  }
}

export function save(expenses: Expense[]): void {
  localStorage.setItem(KEY, JSON.stringify(expenses));
}
```

`src/main.ts`:

```ts
// src/main.ts
import { inMonth, sum, sumByCategory } from "./calculate.ts";
import { load, save } from "./storage.ts";
import { categories, isCategory, type Expense, type NewExpense } from "./types.ts";

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`There is no ${selector} on the page`);
  return element;
}

const form = find<HTMLFormElement>("#new-expense");
const categoryField = find<HTMLSelectElement>("#category");
const dateField = find<HTMLInputElement>("#date");
const monthField = find<HTMLInputElement>("#month");
const message = find<HTMLParagraphElement>("#message");
const totalLine = find<HTMLParagraphElement>("#total");
const bars = find<HTMLUListElement>("#bars");
const list = find<HTMLUListElement>("#expenses");

const money = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const formatMoney = (cents: number): string => money.format(cents / 100);

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

let expenses: Expense[] = load();

function update(newExpenses: Expense[]): void {
  expenses = newExpenses;
  save(expenses);
  draw();
}

// ---------- Drawing the page ----------

function createExpenseLine(expense: Expense): HTMLLIElement {
  const line = document.createElement("li");
  line.dataset.id = expense.id;

  const text = document.createElement("span");
  text.textContent = `${expense.text} (${expense.category}, ${expense.date})`;

  const amount = document.createElement("strong");
  amount.textContent = formatMoney(expense.cents);

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Delete";
  button.setAttribute("aria-label", `Delete ${expense.text}`);

  line.append(text, amount, button);
  return line;
}

function createBar(name: string, cents: number, total: number): HTMLLIElement {
  const line = document.createElement("li");

  const label = document.createElement("span");
  label.textContent = `${name}: ${formatMoney(cents)}`;

  const bar = document.createElement("div");
  bar.className = "bar";
  bar.style.width = total === 0 ? "0%" : `${(cents / total) * 100}%`;

  line.append(label, bar);
  return line;
}

function draw(): void {
  const visible = inMonth(expenses, monthField.value);
  const total = sum(visible);
  const byCategory = sumByCategory(visible);

  totalLine.textContent = `Total: ${formatMoney(total)}`;
  bars.replaceChildren(...categories.map((name) => createBar(name, byCategory[name], total)));
  list.replaceChildren(...visible.map(createExpenseLine));
}

// ---------- Events ----------

function readForm(): NewExpense | null {
  const data = new FormData(form);
  const text = String(data.get("text") ?? "").trim();
  const cents = Math.round(Number(data.get("amount")) * 100);
  const category = data.get("category");
  const date = String(data.get("date") ?? "");

  if (text === "" || !Number.isFinite(cents) || cents <= 0) return null;
  if (!isCategory(category) || date === "") return null;
  return { text, cents, category, date };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const expense = readForm();

  if (!expense) {
    message.textContent = "Please check your entries.";
    return;
  }

  monthField.value = expense.date.slice(0, 7);
  update([...expenses, { id: crypto.randomUUID(), ...expense }]);
  message.textContent = `${expense.text} was saved.`;
  form.reset();
  dateField.value = expense.date;
});

list.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button");
  if (!button) return;
  const id = button.closest("li")?.dataset.id;
  update(expenses.filter((expense) => expense.id !== id));
});

monthField.addEventListener("input", draw);

// ---------- Start ----------

categoryField.append(...categories.map((name) => new Option(name)));
dateField.value = today();
monthField.value = today().slice(0, 7);
draw();
```

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Expense tracker</title>
    <link rel="stylesheet" href="/src/style.css" />
  </head>
  <body>
    <main>
      <h1>Expense tracker</h1>

      <form id="new-expense">
        <div>
          <label for="text">What?</label>
          <input id="text" name="text" maxlength="60" autocomplete="off" required />
        </div>
        <div>
          <label for="amount">How much? (€)</label>
          <input id="amount" name="amount" type="number" min="0.01" step="0.01" required />
        </div>
        <div>
          <label for="category">Category</label>
          <select id="category" name="category"></select>
        </div>
        <div>
          <label for="date">When?</label>
          <input id="date" name="date" type="date" required />
        </div>
        <button>Save</button>
      </form>
      <p id="message" role="status"></p>

      <section>
        <h2>Overview</h2>
        <label for="month">Month</label>
        <input id="month" type="month" />
        <p id="total"></p>
        <ul id="bars"></ul>
      </section>

      <section>
        <h2>Expenses</h2>
        <ul id="expenses"></ul>
      </section>
    </main>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

`src/style.css`:

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1f2937;
  background: #f3f4f6;
}

main {
  display: grid;
  gap: 1rem;
  width: min(100% - 2rem, 44rem);
  margin: 2rem auto;
}

h1,
h2,
#message {
  margin: 0;
}

form,
section {
  padding: 1.5rem;
  background: white;
  border-radius: 1rem;
}

form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: 1rem;
  align-items: end;
}

label {
  display: block;
  font-weight: 600;
}

input,
select,
button {
  width: 100%;
  min-width: 0;
  padding: 0.5rem 0.75rem;
  font: inherit;
  border: 1px solid #6b7280;
  border-radius: 0.5rem;
}

button {
  color: white;
  background: #166534;
  border-color: #166534;
  cursor: pointer;
}

#month {
  width: auto;
  max-width: 100%;
}

#total {
  font-size: 1.5rem;
  font-weight: 700;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

#bars li {
  margin-top: 0.75rem;
}

.bar {
  height: 0.75rem;
  background: #166534;
  border-radius: 999px;
}

#expenses li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  padding: 0.75rem 0;
  border-top: 1px solid #e5e7eb;
}

#expenses span {
  flex: 1 1 12rem;
  overflow-wrap: anywhere;
}

#expenses button {
  width: auto;
  color: #b91c1c;
  background: white;
  border-color: #b91c1c;
}
```

## Look at it again

- **The categories stand in one single place.** The list for the page and the type for the check are made from the same line. Add `"Health"` there, and TypeScript at once shows you the line in `calculate.ts` that you must change too.
- **`NewExpense` has no `id`,** because the form does not know it. `Omit` says exactly this.
- **The form checks, and the code checks again.** The browser helps the visitor, and `readForm` protects the data.
- **The bars have no meaning without their text.** So the amount is always written there too.
- **`calculate.ts` knows nothing about the page.** That is why you can test it in one second without a browser.

What would you lose in JavaScript? The program would run in the same way. But you would have to remember **by yourself** where you must change something when a new category comes.

## Check it

- [ ] Do all tests pass with `node --test`?
- [ ] Does `npx tsc` show nothing?
- [ ] Enter 0.10 three times. Is the total exactly 0.30?
- [ ] Choose another month. Is the list empty, and is the total 0?
- [ ] Reload the page. Is everything still there?
- [ ] Break one test on purpose. Can you read the message?

## Make it better

1. Add a category and follow the errors of TypeScript until everything is green again.
2. Let people change an expense. Which built-in type helps you?
3. Add a limit for each month and show a warning when it is reached.
4. Add a button that downloads all expenses as a JSON file.

You can now write complete programs in JavaScript **and** TypeScript. The next step is React. You will notice that you already know its most important ideas: data first, then draw the page, and never change the old list.
