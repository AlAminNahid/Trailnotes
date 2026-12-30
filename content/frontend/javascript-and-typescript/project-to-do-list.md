---
title: 'Project: to-do list'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The classic among all learning projects, and for a good reason: you add, change, delete, filter and save. Nearly every app does the same things, only with more fields.

We build it in **TypeScript**. If you want to write it in JavaScript, leave out everything that is a type. At the end, you will see how few places that are.

## What it does

- Write a task and add it with Enter or with the button.
- Tick a task off, and it is crossed out.
- Delete a task.
- Show all, only the open ones or only the finished ones.
- After a reload, everything is still there.

## What you practise

Finding elements, forms, events, lists of objects, `map` and `filter`, union types, and `localStorage` with a check.

## Plan first

The most important idea of this project is: **there is one list in the memory, and the page only shows it.**

```text
   click or typing  -->  change the list  -->  save it  -->  draw the page again
```

You never change the page directly. You change the **data**, and then you draw everything new. Then page and data can never say different things. React works with the same idea, so this helps you later.

What does one task need? An `id`, a text, and whether it is done.

## Build it step by step

1. Set up Vite as in *Finding and changing page elements*.
2. Write the HTML and the CSS.
3. Describe a task with a type.
4. Write `draw()`, which shows the list. Try it with two fixed tasks.
5. Add the form.
6. Add ticking off and deleting, with **one** listener on the list.
7. Add the filter.
8. Save and load at the end.

## Hints

- `crypto.randomUUID()` gives you a unique `id`.
- `list.replaceChildren(...)` throws away the old lines and puts in new ones.
- `data-id="..."` on a line helps you find out which task was clicked. In the code, you read it with `line.dataset.id`.

## One solution

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>To-do list</title>
    <link rel="stylesheet" href="/src/style.css" />
  </head>
  <body>
    <main>
      <h1>To-do list</h1>

      <form id="new-task">
        <label for="text">New task</label>
        <div class="row">
          <input id="text" name="text" autocomplete="off" maxlength="100" required />
          <button>Add</button>
        </div>
      </form>

      <fieldset id="filter">
        <legend>Show</legend>
        <label><input type="radio" name="filter" value="all" checked /> All</label>
        <label><input type="radio" name="filter" value="open" /> Open</label>
        <label><input type="radio" name="filter" value="done" /> Done</label>
      </fieldset>

      <ul id="tasks"></ul>
      <p id="summary" role="status"></p>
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
  width: min(100% - 2rem, 32rem);
  margin: 2rem auto;
  padding: 1.5rem;
  background: white;
  border-radius: 1rem;
}

.row {
  display: flex;
  gap: 0.5rem;
}

.row input {
  flex: 1;
  min-width: 0;
}

input,
button {
  font: inherit;
}

.row input,
button {
  padding: 0.5rem 0.75rem;
  border: 1px solid #6b7280;
  border-radius: 0.5rem;
}

button {
  color: white;
  background: #1d4ed8;
  border-color: #1d4ed8;
  cursor: pointer;
}

#filter {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin: 1.5rem 0;
  padding: 0;
  border: none;
}

#tasks {
  margin: 0;
  padding: 0;
  list-style: none;
}

#tasks li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  border-top: 1px solid #e5e7eb;
}

#tasks label {
  overflow-wrap: anywhere;
}

#tasks .done label {
  color: #4b5563;
  text-decoration: line-through;
}

#tasks button {
  color: #b91c1c;
  background: white;
  border-color: #b91c1c;
}
```

`src/main.ts`:

```ts
type Task = { id: string; text: string; done: boolean };
type Filter = "all" | "open" | "done";

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`There is no ${selector} on the page`);
  return element;
}

const form = find<HTMLFormElement>("#new-task");
const filterBox = find<HTMLFieldSetElement>("#filter");
const list = find<HTMLUListElement>("#tasks");
const summary = find<HTMLParagraphElement>("#summary");

// ---------- Saving and loading ----------

function isTask(value: unknown): value is Task {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "text" in value &&
    typeof value.text === "string" &&
    "done" in value &&
    typeof value.done === "boolean"
  );
}

function load(): Task[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem("tasks") ?? "[]");
    return Array.isArray(value) ? value.filter(isTask) : [];
  } catch {
    return [];
  }
}

// ---------- The data ----------

let tasks: Task[] = load();
let filter: Filter = "all";

function update(newTasks: Task[]): void {
  tasks = newTasks;
  localStorage.setItem("tasks", JSON.stringify(tasks));
  draw();
}

// ---------- Drawing the page ----------

function createLine(task: Task): HTMLLIElement {
  const line = document.createElement("li");
  line.dataset.id = task.id;
  line.classList.toggle("done", task.done);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;

  const label = document.createElement("label");
  label.append(checkbox, ` ${task.text}`);

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Delete";
  button.setAttribute("aria-label", `Delete ${task.text}`);

  line.append(label, button);
  return line;
}

function draw(): void {
  const visible = tasks.filter((task) => {
    if (filter === "open") return !task.done;
    if (filter === "done") return task.done;
    return true;
  });

  list.replaceChildren(...visible.map(createLine));

  const open = tasks.filter((task) => !task.done).length;
  summary.textContent = `${open} open, ${tasks.length} in total`;
}

// ---------- Events ----------

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = String(new FormData(form).get("text") ?? "").trim();
  if (text === "") return;

  update([...tasks, { id: crypto.randomUUID(), text, done: false }]);
  form.reset();
});

list.addEventListener("change", (event) => {
  if (!(event.target instanceof HTMLInputElement)) return;
  const id = event.target.closest("li")?.dataset.id;
  update(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
});

list.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button");
  if (!button) return;
  const id = button.closest("li")?.dataset.id;
  update(tasks.filter((task) => task.id !== id));
});

filterBox.addEventListener("change", (event) => {
  if (!(event.target instanceof HTMLInputElement)) return;
  const value = event.target.value;
  if (value === "all" || value === "open" || value === "done") {
    filter = value;
    draw();
  }
});

draw();
```

## Look at it again

- **Everything goes through `update`.** It changes the list, saves it and draws. So you can never forget to save.
- **No task is changed. A new list is made:** adding with `[...tasks, newTask]`, changing with `map`, deleting with `filter`. These three patterns come back in every React app.
- **`textContent` and `append`, but no `innerHTML`.** If somebody writes `<b>Hi</b>` as a task, they see exactly this text.
- **The filter has the type `Filter`,** so a typing mistake such as `"opne"` is found at once.
- **`isTask` protects you from old or broken data** in `localStorage`.

And what would be different in JavaScript? The two `type` lines, everything after a colon, and the angle brackets are gone. The rest stays the same.

## Check it

- [ ] Add three tasks, tick one off and reload the page. Is everything still there?
- [ ] Add a task with only spaces. Does nothing happen?
- [ ] Write `<b>Hi</b>` as a task. Do you see the signs?
- [ ] Use the page with only the keyboard.
- [ ] In DevTools, change the saved text to `broken` and reload. Does the page still work?

After you tick a box with the keyboard, the focus is lost, because the whole list is drawn again. For a real app, you would put the focus back. React does this for you.

## Make it better

1. Add a button "Delete all finished tasks". It should be visible only if there are any.
2. Let people change the text of a task.
3. Give every task a date, and sort by it.
4. Put the focus back on the right checkbox after drawing.
