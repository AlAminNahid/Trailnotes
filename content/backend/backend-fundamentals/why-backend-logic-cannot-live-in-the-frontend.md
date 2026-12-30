---
title: Why backend logic cannot live in the frontend
reviewed: 2026-12-30
reviewEveryMonths: 12
---

You may ask: "My visitor's phone is a computer too. Why don't I put everything there? Then I need no backend."

The answer is one sentence: **the visitor's device belongs to the visitor, not to you.** In the last note, you gave yourself 1000 pizzas with one line of code. This note shows what that means for a real shop.

## Think of a shop without a cashier

Imagine a shop where customers write the price of each item on a piece of paper and put the money in a box. Most people are honest. But one writes "Television: 1 euro".

Would you run your shop like this? Of course not. You want a **cashier** who knows the real prices.

The frontend is the shop window. The backend is the cashier.

## Reason 1: visitors can change everything

A pizza costs 8. The frontend sends an order to the backend, and in the order it says how much to pay:

```json
{ "item": "pizza", "quantity": 2, "price": 8 }
```

A visitor can send **their own** message, without using your page at all. They write `"price": 1`. If the backend believes it, two pizzas cost 2 and not 16.

The rule is: **the visitor says what they want. The backend decides what it costs.**

### The safe version

Save this as `server.mjs` and start it with `node server.mjs`:

```js
import { createServer } from "node:http";

// The real prices are here, on the server.
const prices = new Map([
  ["pizza", 8],
  ["soup", 5],
]);

function calculateTotal(order) {
  const price = prices.get(order.item);              // OUR price
  if (price === undefined) {
    throw new Error("We do not sell that");
  }
  if (!Number.isInteger(order.quantity) || order.quantity < 1) {
    throw new Error("The quantity must be 1 or more");
  }
  return price * order.quantity;
}

const server = createServer(async (request, response) => {
  let text = "";
  for await (const part of request) text += part;    // collect the message

  try {
    const total = calculateTotal(JSON.parse(text));
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ total: total }));
  } catch (error) {
    response.writeHead(400, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: error.message }));
  }
});

server.listen(3000, () => console.log("The shop is open"));
```

Now we try to cheat. Save this as `cheat.mjs`:

```js
async function order(message) {
  const answer = await fetch("http://localhost:3000", {
    method: "POST",
    body: JSON.stringify(message),
  });
  console.log(answer.status, await answer.text());
}

await order({ item: "pizza", quantity: 2, price: 1 });    // a false price
await order({ item: "pizza", quantity: -5 });             // a strange quantity
await order({ item: "car", quantity: 1 });                // not on the menu
```

Run it in a second terminal with `node cheat.mjs`:

```text
200 {"total":16}
400 {"error":"The quantity must be 1 or more"}
400 {"error":"We do not sell that"}
```

None of the tricks work:

- The false price is **ignored**. The backend looks up its own price.
- The other two orders get status **400**, which means "your request is not correct".

Look at `cheat.mjs` again. It has no page and no button. It talks directly to the backend. Everybody can do this, so your backend must be ready for it.

### So is checking in the frontend useless?

No! It is **friendly**. If somebody forgets their email address, the page can tell them at once. But it is only a help for honest people. The check that **protects** you is in the backend. So check twice:

| Check in the | Why |
| --- | --- |
| Frontend | To help the visitor quickly |
| Backend | To protect your app |

## Reason 2: you cannot hide secrets

Your shop uses a payment company. To take money, you need a **secret key**, which is like the password of your shop.

If you put the key into the frontend, you send it to **every visitor**. They press F12 and read it. Making the code hard to read does not help, because a patient person will still find it.

Secrets stay on the server. They are usually kept in **environment variables**, which are settings outside the code.

**Good to know:** some keys *are* made for the frontend. Supabase, for example, has a [publishable key and a secret key](https://supabase.com/docs/guides/getting-started/api-keys). The publishable one may be seen by everyone, because it opens only what your rules allow. If you are not sure, treat a key as secret.

## Reason 3: the browser is a closed playground

Every day your browser runs code from strangers, on every website you visit. To protect you, it keeps this code in a closed playground, called a **sandbox**. A web page cannot simply read the files on your computer or start other programs.

That is good for you as a visitor. But a backend often needs exactly these things: files, other programs, and direct connections to a database.

### CORS in simple words

You will meet this word soon, usually as a red error message.

Your page is at `https://pizza.com`, and it asks for data from `https://weather.com`. The browser is careful. It asks the *weather* server: "May pizza.com read your answer?" If the weather server does not say yes, the browser **does not give the answer to your page**. That is a **CORS error**.

The weather server says yes with one line in its answer:

```text
Access-Control-Allow-Origin: https://pizza.com
```

Remember three things:

1. The **browser** makes this check. It protects its user.
2. Other programs, such as `cheat.mjs`, do not make this check. So CORS **does not protect your backend**.
3. The solution is on the **server** that gives the answer. You cannot repair it in your page. If the other server is not yours, let **your backend** ask it, because backends have no CORS.

(For some requests, the browser asks for permission *before* it sends them. This question is called a **preflight**. You may see it in the Network tab as `OPTIONS`.)

## Reason 4: the database needs a guard

Could the page talk to the database directly? Two problems:

- **The password.** The page would need the database password, and then every visitor would have it. They could read or delete everything.
- **Too many guests.** A database can hold only a limited number of open connections, maybe a few hundred. With 10,000 visitors, each with their own connection, it would stop working.

The backend solves both. It alone knows the password. And it keeps a small number of connections open and **shares** them between all visitors, like ten taxis that serve a whole town. This is called a **connection pool**.

(Services such as Supabase let the frontend ask for data more directly. This is safe only because *their server* stands in between and checks your rules for every request.)

## Reason 5: you cannot count on the visitor's device

Some visitors have a new computer. Others have an old phone with 5% battery on a train. They close the page in the middle of something, and the connection breaks.

Important work, such as taking a payment or preparing a big report, must not depend on that. It belongs on a server that is always on.

## So what goes where?

Ask one question: **"What happens if a visitor changes this?"**

- "Only their own screen looks different." → It may live in the **frontend**.
- "They get money, data or rights that are not theirs." → It must live in the **backend**.

| Frontend | Backend |
| --- | --- |
| **Shows** the price | **Decides** the price |
| Hides the "Delete" button | Checks whether you **may** delete |
| Says "this email looks wrong" | Checks everything again |
| Remembers which tab is open | Saves the order |

## Common mistakes

- **Hiding a button and calling it safe.** The visitor can still send the request. The backend must check it.
- **"CORS protects my API."** No, it protects people who use a browser. Logins and permission checks protect your API.
- **Trusting a number in the address.** Sara opens `/orders/7`, which is her order. Then she types `/orders/8`. Does she see Ali's order? The backend must check that the order is hers.

## Check yourself

1. A visitor sends `"price": 1` for a pizza. What should the backend do?
2. The page already checks the form. Why must the backend check again?
3. Your page shows a CORS error, but `cheat.mjs` can read the same address. Why?
4. A discount code gives 20% off. Which part shows the new price, and which part decides it?

## Answers

1. Ignore it, and use its own price for a pizza.
2. A visitor can switch off the check in the page or send a message without the page. The frontend check helps people. The backend check protects you.
3. The browser makes the CORS check, and `cheat.mjs` does not run in a browser. The server must allow your page.
4. The frontend shows it. The backend checks that the code is real and calculates the price.
