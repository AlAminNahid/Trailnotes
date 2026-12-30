---
title: Events and forms
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A page becomes alive when it reacts: to a click, to typing, to a sent form. Such a moment is called an **event**.

## Think of a doorbell

You do not stand at the door all day and look whether somebody comes. You **install a bell** and go on with your life. When it rings, you go to the door. With `addEventListener`, you install such a bell.

## In JavaScript

```html
<!doctype html>
<html lang="en">
  <body>
    <button id="add">Add a coffee</button>
    <p>Cups: <span id="count">0</span></p>

    <script>
      const button = document.querySelector("#add");
      const count = document.querySelector("#count");
      let cups = 0;

      button.addEventListener("click", () => {
        cups++;
        count.textContent = cups;
      });
    </script>
  </body>
</html>
```

`addEventListener` needs two things:

1. **Which event?** Here `"click"`.
2. **What should happen?** A function. The browser calls it at every click.

Important: you give the function away, and you do not call it yourself. Write `addEventListener("click", save)` and **not** `save()`. With the brackets, it would run at once, and not at the click.

## Common events

| Event | When? |
| --- | --- |
| `click` | A click, or Enter on a button |
| `input` | Something was typed, after every letter |
| `change` | A choice was made, for example in a list |
| `submit` | A form is sent |
| `keydown` | A key was pressed |

## The event object

The browser gives your function an object with details:

```js
document.addEventListener("keydown", (event) => {
  console.log(`You pressed ${event.key}`);
});
```

The most useful things in it are:

- **`event.target`**: the element on which it happened.
- **`event.key`**: which key.
- **`event.preventDefault()`**: "browser, do not do what you normally do".

## Forms

When a form is sent, the browser normally **loads a new page**. In an app, you do not want that. So you stop it and do the work yourself:

```html
<!doctype html>
<html lang="en">
  <body>
    <form id="order">
      <label for="drink">Drink</label>
      <input id="drink" name="drink" required />

      <label for="cups">Cups</label>
      <input id="cups" name="cups" type="number" min="1" value="1" required />

      <button>Order</button>
    </form>
    <p id="message" role="status"></p>

    <script>
      const form = document.querySelector("#order");
      const message = document.querySelector("#message");

      form.addEventListener("submit", (event) => {
        event.preventDefault();

        const data = new FormData(form);
        const drink = data.get("drink").trim();
        const cups = Number(data.get("cups"));

        message.textContent = `Thank you! ${cups} x ${drink}`;
        form.reset();
      });
    </script>
  </body>
</html>
```

Step by step:

1. `preventDefault()` stops the new page.
2. `new FormData(form)` collects all fields. It looks for the `name` of each field, and not for its `id`.
3. Everything from a form is **text**, so the number needs `Number(...)`.
4. We show an answer and empty the form.

**Listen to `submit` on the form, and not to `click` on the button.** Then Enter works too, and the browser checks `required` and `min` for you.

## Many buttons, one listener

You have a list with 50 lines, and each has a "Delete" button. Do you need 50 bells? No, one is enough. An event **climbs up**: from the button to the line, to the list, to the page. So the list can listen for all of them:

```js
const list = document.querySelector("#orders");

list.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  button.closest("li").remove();
});
```

`closest("li")` looks upwards for the next `<li>`. This also works for lines that you add **later**.

## In TypeScript

The browser events are already described. TypeScript knows by itself that a `keydown` has a `key`:

```ts
document.addEventListener("keydown", (event) => {
  console.log(event.key.toLowerCase());
});
```

It also finds events that have no such thing:

```ts
document.addEventListener("click", (event) => {
  console.log(event.key); // error
});
```

```text
Property 'key' does not exist on type 'PointerEvent'.
```

With forms, you will meet this message:

```ts
const form = document.querySelector<HTMLFormElement>("#order")!;
const data = new FormData(form);
const drink = data.get("drink").trim(); // error
```

```text
Object is possibly 'null'.
```

TypeScript does not know whether there is a field with the name `drink`. And even if there is, it could be an uploaded **file** and not a text. The simplest solution is `String(...)`. It turns everything into a text:

```ts
const form = document.querySelector<HTMLFormElement>("#order");

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const drink = String(data.get("drink") ?? "").trim();
  const cups = Number(data.get("cups"));

  console.log(drink, cups);
});
```

And `event.target` could be anything, so ask first:

```ts
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button");
  console.log(button?.textContent);
});
```

After the first line, TypeScript knows that `target` is an element of the page.

## Common mistakes

- **Brackets after the function name:** `addEventListener("click", save())`.
- **Forgetting `preventDefault()`.** The page loads again, and everything is gone.
- **No `name` on a field.** `FormData` does not see it.
- **A click on a `<div>`.** It does not work with the keyboard. Use a `<button>`.

## Check yourself

1. What does `event.preventDefault()` do in a form?
2. Why should you listen to `submit` and not to `click`?
3. `data.get("cups")` gives you `"3"`. What do you have to do before you calculate?
4. How can one listener work for 50 buttons?

## Answers

1. It stops the browser from sending the form and loading a new page.
2. `submit` also reacts to the Enter key, and it comes only when the browser has checked the fields.
3. Turn it into a number with `Number(...)`.
4. The event climbs up to the parent. The parent listens and looks with `closest` where the click happened.
