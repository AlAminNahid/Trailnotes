---
title: How a frontend works
reviewed: 2026-12-30
reviewEveryMonths: 6
---

A **frontend** is the part of an app that you see. Here is the surprising thing about a web page: its code comes **from** a server, but it runs **on your own device**. When you understand this, the next note will be easy.

## Think of flat-pack furniture

You order a table from a furniture shop. The shop does not send a finished table. It sends a box with the parts and instructions, and **you build it at home**.

A web page is similar. The server sends a box with files. Your browser opens it and builds the page on your device. After that, the page is in **your** home. The shop cannot see what you do with it, and you can paint it, cut it or throw parts away.

## What is in the box?

| File | Its job | For a "Buy" button |
| --- | --- | --- |
| **HTML** | What is on the page | There is a button |
| **CSS** | How it looks | The button is green and round |
| **JavaScript** | What it does | A click puts a pizza in the cart |

## What happens when you open a page?

1. Your browser asks the server: "Please give me this page."
2. The server sends the **HTML**.
3. The browser reads it and notices: "I also need a CSS file, some JavaScript and three pictures."
4. It asks for each of them.
5. The **CSS** arrives, and the page gets its look.
6. The **JavaScript** starts, and the buttons work.

You can watch this. Open a website, press **F12**, choose the **Network** tab and reload the page. Every line is one file that your browser has asked for.

## Build a tiny frontend

Save this as `index.html` and open it with a double click:

```html
<!doctype html>
<html lang="en">
  <body>
    <h1>Pizza shop</h1>
    <button id="add">Add a pizza</button>
    <p>In your cart: <span id="count">0</span></p>

    <script>
      let count = 0;
      const button = document.querySelector("#add");
      const text = document.querySelector("#count");

      button.addEventListener("click", () => {
        count = count + 1;
        text.textContent = count;
      });
    </script>
  </body>
</html>
```

Click the button. The number goes up.

What happens in the script?

1. `let count = 0` starts with an empty cart.
2. `document.querySelector("#add")` finds the button on the page.
3. `addEventListener("click", ...)` says: "when somebody clicks, do this".
4. Each click adds 1 and writes the new number on the page.

Now try two experiments:

- **Turn off your internet and click.** It still works! There is no server. Your own browser does the work.
- **Reload the page.** The number is 0 again. It was only in the memory of the page, and nobody saved it. To keep it for good, you would send it to a **backend**.

## Now cheat a little

Press **F12**, open the **Console** tab, type this line and press Enter:

```js
document.querySelector("#count").textContent = 1000;
```

The page says that you have 1000 pizzas. You have changed a page in your browser, and nothing stopped you.

This is not a bug. The page is on **your** device, so you can do what you like with it. Other visitors do not see your change. But remember this moment, because it is the reason for the whole next note.

## Frontend and backend side by side

| | Frontend | Backend |
| --- | --- | --- |
| **Runs on** | The visitor's device | Your server |
| **Who can read the code?** | Everybody | Only your team |
| **Who can change it?** | The visitor, on their own device | Only your team |
| **Good for** | Showing things and reacting quickly | Saving, checking and deciding |

## Who builds the page?

You will soon hear these three names. The question behind them is simple: **when is the HTML made, and where?** Think of the furniture again.

| Name | What happens | Furniture | Good for |
| --- | --- | --- | --- |
| **Client-side rendering** (CSR) | The browser gets a nearly empty page and builds it with JavaScript | You build the table at home | Apps with many clicks, such as an online editor |
| **Server-side rendering** (SSR) | The server builds the page when you ask for it | The shop builds your table when you order it | Pages with fresh data, such as a news page |
| **Static generation** | The page was built before anyone asked | A finished table is waiting in the shop | Pages that rarely change, such as a blog or a help page |

A finished page usually appears faster. One website can use all three for different pages.

## Good to know: both sides in one project

Modern tools such as **Next.js** let you write the frontend and the backend in **one project**. That is practical, but it can be confusing: two files lie next to each other, and one runs in the browser and the other on the server.

In Next.js, a file that starts with `"use server"` contains functions that run on the server. The browser can call them as if they were normal functions:

```js
"use server";

export async function orderPizza(size) {
  // This runs on the server.
  // Check here who is asking, and whether the size is allowed.
}
```

It looks like a normal function, but behind it the browser still sends a **request** over the internet. Anybody can send that request. So check everything in it, as in any other backend.

You do not need this now. Just keep one question in mind for every file: **"Does this run on my server or on the visitor's device?"**

## Common mistakes

- **"Nobody will look at my code."** Everybody can. Press F12 on any website and you see its code.
- **Putting a password or a secret key into the frontend.** You send it to every visitor.
- **Testing only on your fast laptop.** Many visitors have an old phone and slow internet. Big pictures and a lot of JavaScript hurt them most.

## Check yourself

1. The code comes from a server. Where does it run?
2. Why is the cart empty after a reload?
3. Which way of building pages fits a blog, and why?
4. You changed the number to 1000 in the Console. Does the shop now owe you 1000 pizzas?

## Answers

1. On the visitor's device, in the browser.
2. The number was only in the memory of the page. Nothing saved it. A backend with a database could keep it.
3. Static generation. A blog post is the same for everybody and rarely changes, so it can be built once and sent out quickly.
4. No. You only changed the text on your own screen. The backend knows nothing about it, and the backend decides what you really get.
