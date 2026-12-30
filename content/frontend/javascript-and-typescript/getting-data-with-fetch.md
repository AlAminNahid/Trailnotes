---
title: Getting data with fetch
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The interesting data is usually not in your page. It is on a server: products, messages, the weather. With `fetch`, your page can ask for it.

## Think of a letter with an answer

You write a letter: "Please send me your price list." After a while, an envelope comes back. First you look at the **envelope**: did it arrive, or does it say "address unknown"? Then you **open** it and read what is inside.

`fetch` works in exactly these two steps, and that is why you see `await` twice.

## In JavaScript

For practice, there is a free server with invented people. It is called [JSONPlaceholder](https://jsonplaceholder.typicode.com):

```js
const response = await fetch("https://jsonplaceholder.typicode.com/users/1");
const user = await response.json();

console.log(response.status);
console.log(user.name);
console.log(user.address.city);
```

```text
200
Leanne Graham
Gwenborough
```

1. **`await fetch(...)`** brings the envelope, the `response`.
2. **`await response.json()`** opens it and turns the text into an object.

An address that gives you data and not a page is called an **API**.

## A big trap: 404 is not an error for `fetch`

```js
const response = await fetch("https://jsonplaceholder.typicode.com/users/9999");
console.log(response.ok);
console.log(response.status);
```

```text
false
404
```

There is no such person, but `fetch` did not complain. An envelope came back, and for `fetch` that is a success. It throws an error only if **nothing at all** comes back, for example without internet.

So look at the envelope before you open it:

```js
async function getUser(id) {
  const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);
  if (!response.ok) {
    throw new Error(`The server answered with ${response.status}`);
  }
  return response.json();
}

try {
  const user = await getUser(9999);
  console.log(user.name);
} catch (error) {
  console.log(error.message);
}
```

```text
The server answered with 404
```

`response.ok` is true for all codes from 200 to 299. **This check belongs into every `fetch`.**

## Sending data

If you want to send something, you say how and what:

```js
const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Good coffee", userId: 1 }),
});

const saved = await response.json();
console.log(response.status, saved.title);
```

```text
201 Good coffee
```

- **`method`**: `GET` (the normal case) means "give me", and `POST` means "here is something new".
- **`headers`**: "I am sending you JSON".
- **`body`**: the content, packed with `JSON.stringify`.

(This practice server only acts as if it had saved it.)

## On a page: three states

Loading takes time, and it can fail. So a good page has **three** faces:

1. **Loading:** "One moment, please…"
2. **Error:** "That did not work. Please try again."
3. **Finished:** the data (or "Nothing found").

```js
async function show() {
  const box = document.querySelector("#box");
  box.textContent = "Loading…";

  try {
    const user = await getUser(1);
    box.textContent = user.name;
  } catch {
    box.textContent = "That did not work. Please try again.";
  }
}
```

Beginners often build only number 3. Then the visitor sees an empty page and does not know what is going on.

## In TypeScript

What is the type of `response.json()`? It is `any`, as with `JSON.parse`. TypeScript cannot know what a server will send. It is easy to write a wish:

```ts
type User = { id: number; name: string };

async function getUser(id: number): Promise<User> {
  const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);
  return response.json();
}

const user = await getUser(1);
console.log(user.name.toUpperCase());
```

```text
LEANNE GRAHAM
```

From here on, TypeScript helps you: it knows `user.name`, and it finds `user.nmae`.

But remember: it is **your** promise that a `User` comes back. If it is your own server and you know it well, this is often good enough. If it is a foreign server, or if the data is important, check it:

```ts
type User = { id: number; name: string };

function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number" &&
    "name" in value &&
    typeof value.name === "string"
  );
}

async function getUser(id: number): Promise<User> {
  const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);

  const data: unknown = await response.json();
  if (!isUser(data)) throw new Error("The server sent something unexpected");
  return data;
}

console.log((await getUser(2)).name);
```

```text
Ervin Howell
```

You write `unknown`, and TypeScript forces you to check. If the server changes one day, you get a clear message and not a strange bug somewhere else.

## Special characters in an address

If a person types something, it must not go into the address as it is. A `&` or a space would break it. `URLSearchParams` takes care of this:

```js
const params = new URLSearchParams({ q: "milk & honey", limit: "5" });
console.log(params.toString());
```

```text
q=milk+%26+honey&limit=5
```

## Stopping a request

A person types "cof" and then "coffee". The answer for "cof" may arrive **later** and replace the right one. With an `AbortController`, you cancel the old request:

```js
const controller = new AbortController();
const request = fetch("https://jsonplaceholder.typicode.com/users", { signal: controller.signal });

controller.abort();

try {
  await request;
} catch (error) {
  console.log(error.name);
}
```

```text
AbortError
```

You will need this in the next project. For a time limit, there is an even shorter way: `fetch(url, { signal: AbortSignal.timeout(5000) })` gives up after 5 seconds.

## "Blocked by CORS policy"

You will see this red message one day. The other server does not allow your page to read its answer. You cannot repair this in your page. The Backend subject explains why, in *Why backend logic cannot live in the frontend*.

## Common mistakes

- **Not checking `response.ok`.**
- **Forgetting the second `await`** in front of `response.json()`.
- **Secret keys in the address or in the code.** Everybody can read them in the browser.
- **No "Loading" and no error message.**

## Check yourself

1. Why do you need `await` twice?
2. The server answers with 500. Does `fetch` throw an error?
3. Which three states should a page show?
4. Why is `const user: User = await response.json()` only a promise?

## Answers

1. The first one waits for the answer (the envelope), and the second one waits until the content has been read.
2. No. You have to look at `response.ok` yourself.
3. Loading, error and finished.
4. `json()` gives you `any`. TypeScript believes the type that you write, but nobody has checked what the server really sent.
