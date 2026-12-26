---
title: How a frontend works
reviewed: 2026-12-26
reviewEveryMonths: 6
---

To see why some work belongs on the server, first look at what happens on the other side. A web **frontend** is code that a server **sends** to the user and the user's own device **runs**.

## Three languages

| Language   | Its job                                        |
| ---------- | ---------------------------------------------- |
| HTML       | Structure: headings, forms, buttons            |
| CSS        | Appearance: colours, layout, fonts             |
| JavaScript | Behaviour: what happens when you click or type |

## What happens when you open a page

```text
1. Browser requests the page        ──▶ Server
2. Server sends HTML                ◀──
3. Browser reads the HTML and finds links to CSS, JS, images, fonts
4. Browser requests each of them    ──▶
5. CSS arrives: the page is styled and painted
6. JavaScript runs: buttons and forms become interactive
```

Open your browser's developer tools, go to the **Network** tab and reload any site. You will see these requests one by one.

## A tiny frontend

Save this as `index.html` and open it in a browser.

```html
<!doctype html>
<html lang="en">
  <body>
    <button id="add">Add to cart</button>
    <p>Items: <span id="count">0</span></p>

    <script>
      let count = 0;
      document.querySelector("#add").addEventListener("click", () => {
        count += 1;
        document.querySelector("#count").textContent = count;
      });
    </script>
  </body>
</html>
```

The button works with no server at all, because your browser is doing the work. Reload the page and the count returns to 0: nothing was saved anywhere but in that page's memory.

## The key difference

|                             | Backend                      | Frontend                                 |
| --------------------------- | ---------------------------- | ---------------------------------------- |
| Where the code runs         | Your servers                 | The user's device                        |
| Who can read it             | Your team                    | Anyone who opens developer tools         |
| Who can change what it does | Your team                    | The user, on their own device            |
| What you control            | The machine and its software | Almost nothing: device, browser, network |

## Where is the HTML built?

**Client-side rendering (CSR).** The server sends a nearly empty HTML file and JavaScript. The browser fetches data and builds the page. It suits app-like screens, but the first view can be slower.

**Server-side rendering (SSR).** The server builds the HTML with the data already in it, so content appears sooner. JavaScript then attaches the event handlers, which is called **hydration**.

**Static generation.** Pages are built ahead of time and served as ready files. This suits content that changes rarely, such as documentation.

One application can use all three on different pages.

## Going deeper: one project, both sides

Frameworks such as Next.js let frontend and backend code live in one project. With **React Server Components**, some components run only on the server and their code is not sent to the browser. With **Server Functions**, browser code can call a function that runs on the server:

```js
"use server";

export async function addToCart(productId) {
  // Runs on the server. Check the user and the input here.
}
```

This looks like an ordinary function call, but underneath it is still a network request. Anyone can send that request with any values, so every server function must check the input and the user's permission, exactly like any other backend endpoint.

The line between frontend and backend did not disappear. It moved inside your project, and you have to know which side each file is on.

## From experience

A slow page is often not a slow server. Look at the Network tab: large images and too much JavaScript are frequent causes, especially on cheaper phones.

## Common mistakes

- **Believing hidden or minified code is secret.** If the browser can run it, a person can read it.
- **Putting a key in frontend code.** Environment variables that are bundled into the frontend become public.
- **Testing only on a fast laptop.** Your users may have a slow phone and a weak connection.

## Check yourself

1. Why did the count reset on reload? What would you need to keep it?
2. Which rendering style suits a blog, and why?
3. Where does the code in a `"use server"` function run, and why must it still check its input?
