---
title: Why we need backends
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Does every app need a backend? No. A calculator on your phone works alone. But as soon as people **share** something, or somebody must **check the rules**, one phone is not enough. You need a place in the middle that everybody uses and nobody can cheat.

## Think of two friends and a notebook

Sara and Ali share a flat and write down who has paid for what. If each of them keeps **their own** notebook, the two notebooks soon say different things. Who is right?

The answer is simple: use **one notebook** and keep it in one place. Both can look at it, and both see the same.

A backend is that one notebook, with a careful person next to it who checks every entry.

## The story of the last pizza

One pizza is left. Sara and Ali both open the food app, and both phones say "1 pizza left". Both tap **Order** at nearly the same time.

**Without a backend,** each phone decides alone. Both say "Order accepted!", but there is only one pizza. One of them will be hungry and angry.

**With a backend,** both phones ask the same kitchen. The first one gets the pizza. The second one gets an honest answer: "Sorry, sold out."

## See it in code

Save this as `server.mjs` and start it with `node server.mjs`:

```js
import { createServer } from "node:http";

let pizzasLeft = 1;                      // the one shared "notebook"

const server = createServer((request, response) => {
  if (request.method === "POST" && request.url === "/order") {
    if (pizzasLeft > 0) {
      pizzasLeft = pizzasLeft - 1;
      response.writeHead(200);
      response.end("Order accepted");
    } else {
      response.writeHead(409);
      response.end("Sorry, sold out");
    }
  } else {
    response.writeHead(404);
    response.end("Not found");
  }
});

server.listen(3000, () => console.log("The kitchen is open"));
```

Now we need two customers. Save this as `customers.mjs`:

```js
const sara = await fetch("http://localhost:3000/order", { method: "POST" });
console.log("Sara:", sara.status, await sara.text());

const ali = await fetch("http://localhost:3000/order", { method: "POST" });
console.log("Ali:", ali.status, await ali.text());
```

Leave the server running, open a **second** terminal and run:

```bash
node customers.mjs
```

```text
Sara: 200 Order accepted
Ali: 409 Sorry, sold out
```

There are two new things here:

- **`POST`** is the **method**. It tells the server what kind of request this is. `GET` means "show me something". `POST` means "here is something new, please do it". Opening a page in the browser is always a `GET`.
- **`409`** is a status code that means "this does not fit with the current situation". Here, there is no pizza left.

The most important line is `let pizzasLeft = 1`. The number exists **once**, on the server, and not on Sara's or Ali's phone. A real app keeps it in a database, so it is still correct after a restart.

## The five reasons for a backend

### 1. Your data survives

If your photos are only on your phone and the phone falls into the sea, they are gone. If a backend has saved them, you log in on a new phone and everything is there.

### 2. People can share

Chats, shared documents, online games: everybody must see the **same** thing. That needs one shared place.

### 3. Somebody must check who you are

There are two different questions, and their names sound very similar:

| Question | Name | In a hotel |
| --- | --- | --- |
| Who are you? | **Authentication** | You show your passport at the desk |
| What may you do? | **Authorization** | Your key opens your own room, and not the others |

First the backend finds out who you are. Then it decides what you may do. A customer may see their own orders. The restaurant owner may see all of them.

### 4. The rules must count for everybody

"One pizza can be sold only once." "You cannot spend more money than you have." If only your phone checks such a rule, a clever person can change the app on their phone and break it. The backend checks the rule for **everyone**.

### 5. Work goes on while you sleep

A reminder at 8 in the morning, a monthly bill, the preparation of a long video: this must happen even if your phone is off.

## Follow one tap: "Like"

Now you can understand what happens when you like a friend's photo:

```text
Your phone: "I like photo 42"
      |
      v
Backend:  1. Who is this?               (authentication)
          2. May they see this photo?   (authorization)
          3. Did they like it before?   (a rule: count only once)
          4. Save it                    (the data survives)
          5. Tell the owner             (sharing)
      |
      v
Your friend's phone: "Sara likes your photo"
```

One tap, and nearly all the reasons are there.

## Do I have to build it myself?

Not always. Services such as **Supabase** and **Firebase** give you a ready-made backend with a database, login and file storage. It is like renting a kitchen with a cook.

| Take a ready-made backend when... | Write your own when... |
| --- | --- |
| You need the usual things: login, data, files | Your rules are special or complicated |
| You want to be fast | You connect many other services |
| Your team is small | You want full control |

Even with a ready-made backend, **you** must write the rules, such as "users may change only their own orders". If you forget them, strangers may be able to read everything.

## Common mistakes

- **Building a backend that nobody needs.** A calculator or a simple information page works without one.
- **Believing the message.** If a request says "I am the owner", that proves nothing. The backend must check it.
- **Thinking that a ready-made service is safe by itself.** You still have to write the rules.

## Check yourself

1. Does a note app that is used by one person on one phone need a backend? What if they want to see the notes on their laptop too?
2. What is the difference between authentication and authorization?
3. In the pizza example, why is `pizzasLeft` on the server and not on the phones?
4. You run `customers.mjs` a second time without restarting the server. What do you see?

## Answers

1. No, the phone alone is enough. With a laptop, yes: the notes must be in a place that both devices can reach.
2. Authentication asks "who are you?". Authorization asks "what may you do?".
3. So that there is only one number, and everybody uses it. With one number on each phone, both could sell the same pizza.
4. Both get `409 Sorry, sold out`, because the only pizza is already gone. The server remembers this until it is restarted.
