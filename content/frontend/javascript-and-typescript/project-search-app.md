---
title: 'Project: search app with live data'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You will build a book search. The visitor types a word, and real books appear while they type. The data comes from [Open Library](https://openlibrary.org), a free project of the Internet Archive. You need no key and no account.

## What it does

- While you type, the results appear by themselves.
- The page does **not** ask the server after every letter. It waits until you stop for a moment.
- It shows "Searching…", "Nothing found" and a friendly error message.
- An old answer can never replace a newer one.

## What you practise

`fetch`, `async` and `await`, checking foreign data, union types for the states, `AbortController`, and a timer.

## Plan first

At every moment, the page is in exactly **one** state. Write them down before you write code:

| State | What the visitor sees |
| --- | --- |
| `idle` | "Type at least three letters" |
| `loading` | "Searching…" |
| `error` | "That did not work. Please try again." |
| `done` | The books, or "Nothing found" |

This is made for a union type with a label.

## Build it step by step

1. Open this address in your browser and look at the data: `https://openlibrary.org/search.json?q=coffee&limit=3&fields=key,title,author_name,first_publish_year`
2. Write a type for one book.
3. Write `search(word)`, which gives back a list of books. Test it with `console.log`.
4. Write the HTML and the function `draw(state)`. Try each state with invented data.
5. Connect the text field.
6. Add the waiting and the cancelling.

## Hints

- **Waiting until somebody stops typing** is called **debounce**. Start an alarm clock with `setTimeout`. If a new letter comes, stop the old clock with `clearTimeout` and start a new one.
- Some old books have no author and no year. So these fields are optional.
- Ask only for the fields that you need. Then the answer is small and quick.

## One solution

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Book search</title>
    <link rel="stylesheet" href="/src/style.css" />
  </head>
  <body>
    <main>
      <h1>Book search</h1>
      <form id="search-form" role="search">
        <label for="word">Title, author or topic</label>
        <input id="word" name="word" type="search" autocomplete="off" />
      </form>
      <p id="status" role="status"></p>
      <ul id="books"></ul>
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
  width: min(100% - 2rem, 40rem);
  margin: 2rem auto;
}

label {
  display: block;
  font-weight: 600;
}

input {
  width: 100%;
  margin-top: 0.25rem;
  padding: 0.75rem;
  font: inherit;
  border: 1px solid #6b7280;
  border-radius: 0.5rem;
}

#books {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

#books li {
  padding: 1rem;
  overflow-wrap: anywhere;
  background: white;
  border-radius: 0.75rem;
}

#books h2 {
  margin: 0;
  font-size: 1.125rem;
}

#books p {
  margin: 0;
  color: #4b5563;
}
```

`src/main.ts`:

```ts
type Book = {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
};

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; books: Book[] };

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`There is no ${selector} on the page`);
  return element;
}

const form = find<HTMLFormElement>("#search-form");
const field = find<HTMLInputElement>("#word");
const statusLine = find<HTMLParagraphElement>("#status");
const list = find<HTMLUListElement>("#books");

// ---------- Getting the data ----------

function isBook(value: unknown): value is Book {
  if (typeof value !== "object" || value === null) return false;
  if (!("key" in value) || typeof value.key !== "string") return false;
  if (!("title" in value) || typeof value.title !== "string") return false;
  if ("author_name" in value && !Array.isArray(value.author_name)) return false;
  if ("first_publish_year" in value && typeof value.first_publish_year !== "number") return false;
  return true;
}

async function search(word: string, signal: AbortSignal): Promise<Book[]> {
  const params = new URLSearchParams({
    q: word,
    limit: "10",
    fields: "key,title,author_name,first_publish_year",
  });

  const response = await fetch(`https://openlibrary.org/search.json?${params}`, { signal });
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);

  const data: unknown = await response.json();
  if (typeof data !== "object" || data === null || !("docs" in data) || !Array.isArray(data.docs)) {
    throw new Error("The server sent something unexpected");
  }
  return data.docs.filter(isBook);
}

// ---------- Drawing the page ----------

function createLine(book: Book): HTMLLIElement {
  const line = document.createElement("li");

  const title = document.createElement("h2");
  title.textContent = book.title;

  const details = document.createElement("p");
  const author = book.author_name?.join(", ") ?? "Unknown author";
  details.textContent = `${author}, ${book.first_publish_year ?? "year unknown"}`;

  line.append(title, details);
  return line;
}

function draw(state: State): void {
  list.replaceChildren();

  switch (state.status) {
    case "idle":
      statusLine.textContent = "Type at least three letters.";
      break;
    case "loading":
      statusLine.textContent = "Searching…";
      break;
    case "error":
      statusLine.textContent = "That did not work. Please try again.";
      break;
    case "done":
      statusLine.textContent = state.books.length === 0 ? "Nothing found." : `${state.books.length} books`;
      list.replaceChildren(...state.books.map(createLine));
      break;
  }
}

// ---------- Typing ----------

let timer: ReturnType<typeof setTimeout> | undefined;
let controller = new AbortController();

async function startSearch(word: string): Promise<void> {
  controller = new AbortController();
  const { signal } = controller;
  draw({ status: "loading" });

  try {
    const books = await search(word, signal);
    draw({ status: "done", books });
  } catch {
    if (signal.aborted) return; // a newer search is already running
    draw({ status: "error" });
  }
}

field.addEventListener("input", () => {
  clearTimeout(timer);
  controller.abort();

  const word = field.value.trim();
  if (word.length < 3) {
    draw({ status: "idle" });
    return;
  }
  timer = setTimeout(() => startSearch(word), 400);
});

form.addEventListener("submit", (event) => event.preventDefault());

draw({ status: "idle" });
```

## Look at it again

- **There is always exactly one state.** "Loading" and "error" can never be visible at the same time, because `State` does not allow it.
- **Debounce:** each letter throws away the old alarm clock. The search starts only 400 milliseconds after the last letter.
- **`controller.abort()`** cancels the old question. If its answer comes anyway, nobody is interested any more.
- **`filter(isBook)`** simply leaves out a book with strange data. One bad entry does not break the whole page.
- **The author and the title come from strangers.** So we use `textContent` and not `innerHTML`.

In JavaScript, the code would be the same without the types. But look at `book.author_name?.join`. Would you have thought of the books without an author? TypeScript reminded you.

## Check it

- [ ] Open the Network tab and type "coffee" quickly. Is there only **one** request, and not six?
- [ ] In the Network tab, choose "Offline" and search. Do you see the error message?
- [ ] Search for `xqzkwv`. Do you see "Nothing found."?
- [ ] Choose "Slow 4G" in the Network tab. Do you see "Searching…"?

Be friendly to free services: do not send more questions than you need. That is another reason for the debounce.

## Make it better

1. Add a button "Try again" to the error message.
2. Remember the last word in `localStorage`.
3. Add "More results". The address accepts `page=2`.
4. Show the cover. In the docs of Open Library, look for "Covers API".
