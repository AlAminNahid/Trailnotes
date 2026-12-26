---
title: Why backend logic cannot live in the frontend
reviewed: 2026-12-26
reviewEveryMonths: 12
---

It is a fair question. The user's device is a computer too, so why not let it talk to the database and do all the work?

Because frontend code runs on a device **you do not control**. Some logic can live there, but anything that must be trusted cannot.

## 1. The user can change everything

Anyone can open developer tools, edit the code or skip your page completely and send their own requests. Suppose a shop's server accepts whatever price it is given:

```js
// Unsafe: trusts the client
const total = body.price * body.quantity;
```

Someone sends a price of 1. The correct version takes only _what_ the user wants, and looks up the price itself:

```js
import { createServer } from "node:http";

const prices = { keyboard: 2500, mouse: 900 };

createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.method !== "POST") return send(405, { error: "Use POST" });

  let text = "";
  for await (const chunk of req) text += chunk;

  let order;
  try {
    order = JSON.parse(text);
  } catch {
    return send(400, { error: "Invalid JSON" });
  }

  const { item, quantity } = order ?? {};
  if (
    !Object.hasOwn(prices, item) ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    return send(400, { error: "Invalid order" });
  }
  send(200, { total: prices[item] * quantity });
}).listen(3000);
```

```bash
curl -d '{"item":"keyboard","quantity":2,"price":1}' http://localhost:3000
```

```text
{"total":5000}
```

The extra `price` is simply ignored. Checking input in the frontend is still helpful, because it gives quick feedback, but it is for the user's convenience. The check that protects you is on the server.

## 2. Secrets cannot be hidden

A payment provider's secret key, a database password or a signing key placed in frontend code is **published**. Obfuscating it only slows someone down. Secrets stay on the server, usually in environment variables or a secret manager.

Some keys are designed to be public, such as Supabase's publishable key. These are safe only because the access rules are enforced on the server side.

## 3. The browser is a sandbox

A browser runs code from strangers, so it must protect the user. A web page cannot freely read your files, start programs or open raw network connections. That is good for users and limiting for backend work.

### CORS, precisely

An **origin** is the scheme, host and port together: `https://shop.com` and `https://api.shop.com` are different origins.

By default, JavaScript on one origin **may not read the response** from another. The other server can allow it with headers such as:

```text
Access-Control-Allow-Origin: https://shop.com
```

For some requests (for example a `DELETE`, or one with a JSON content type), the browser first sends a "preflight" `OPTIONS` request to ask permission, and does not send the real request if the answer is no. Simple requests are sent anyway; only reading the answer is blocked.

So remember:

- CORS does **not** stop `curl`, scripts or other servers. It is not a way to secure your API.
- Your own backend can call another service without CORS getting in the way.

## 4. Database connections

A backend uses a **database driver** and keeps a **connection pool**: a set of open connections reused by many requests, because opening one is costly and a database allows only a limited number.

A browser cannot use these ordinary drivers, since it cannot open raw network connections. And thousands of users each connecting directly would exhaust the database. Most importantly, a database password in the browser would give everyone your data.

Some hosted services do let the frontend query data safely. It works because their server checks every request against the signed-in user's identity and your rules, such as **row level security**. The frontend is still not trusted.

## 5. You cannot rely on the user's computer

Devices range from powerful desktops to old phones on weak networks. They close tabs, sleep and go offline. Heavy or essential work, such as generating a large report or charging a card, belongs on a machine you can monitor and scale.

## So what belongs where?

| Frontend               | Backend                       |
| ---------------------- | ----------------------------- |
| Layout and interaction | Login checks and permissions  |
| Instant form hints     | Final validation of all input |
| Temporary screen state | The trusted copy of data      |
| Showing a price        | Deciding the price            |

## From experience

Before shipping a feature, imagine a user who sends any request they like, in any order, as many times as they like. If your app stays correct, the logic is in the right place.

## Common mistakes

- **Hiding a button instead of checking permission.** The request can still be sent.
- **Thinking CORS protects your API.** Authentication and authorization do that.
- **Trusting an ID in the request.** Always check that this user may access that record.

## Check yourself

1. Name two ways to send a request without using your frontend.
2. Why is a discount calculated only in JavaScript on the page a problem?
3. Your frontend gets a CORS error, but `curl` works. Why?
