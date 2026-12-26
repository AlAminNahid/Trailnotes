---
title: What is a backend?
reviewed: 2026-12-26
reviewEveryMonths: 12
---

A **backend** is the part of an application that runs on computers you control, away from the user. It waits for requests, decides what to do with them, works with the stored data and sends back an answer.

The part the user sees and touches, such as a web page or a mobile app, is the **frontend**.

## The mental model

Think of a restaurant. You sit at a table, read the menu and order. That is the frontend. The kitchen receives the order, checks what is available, cooks and sends the plate out. That is the backend.

You never walk into the kitchen. You can only ask for things, and the kitchen decides what it will serve.

## Client and server

Two words appear everywhere in backend work:

- A **client** is whatever sends a request: a browser, a mobile app, a command line tool or even another server.
- A **server** is a program that waits for requests and answers them.

"Server" is used for two things: the program that listens, and the machine that program runs on. When it matters, say which one you mean.

```text
Client  ── request  ──▶  Server  ──▶  Database
Client  ◀── response ──  Server  ◀──  Database
```

A conversation always has this shape: the client asks first, and the server answers. (Techniques for a server to push messages, such as WebSockets, still start with the client opening the connection.)

## Ports and protocols

To reach a server program you need two things:

- **An address**, which says which machine. You usually type a name such as `example.com`, which is turned into an IP address.
- **A port**, which is a number that says which program on that machine. Ports 80 (HTTP) and 443 (HTTPS) are the standard ones for the web, so browsers leave them out of the address.

Both sides must also speak the same **protocol**, an agreed set of rules for messages. Most web backends use **HTTP**, secured as **HTTPS**. You will also meet **WebSocket** for two-way live updates and **gRPC**, which is common between servers.

## Your first backend

This is a complete backend in Node.js. Save it as `server.mjs` and run `node server.mjs`.

```js
import { createServer } from "node:http";

const server = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/hello") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Hello from the backend" }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(3000, () => console.log("Listening on http://localhost:3000"));
```

In a second terminal, act as the client:

```bash
curl http://localhost:3000/hello
```

```text
{"message":"Hello from the backend"}
```

Read the program again. It **listens** on port 3000, **inspects** each request (its method and path) and **responds** with a status code and some data. Large backends do far more between those last two steps, but the shape is the same.

`localhost` means "this same machine", so nobody else on the internet can use this address. Making it reachable by others is the subject of the next note.

## What a backend does all day

- **Serves data:** your profile, a list of products, search results.
- **Accepts data:** a new comment, an upload, an order.
- **Checks identity and permission:** who is asking, and are they allowed?
- **Applies the rules** of the business: a discount, a stock limit.
- **Stores things** so they are still there tomorrow.
- **Talks to other services:** payments, email, maps.

## Going deeper: where the server runs today

A server was once almost always a machine you set up and looked after. Today your backend code commonly runs in one of these:

| Where               | What you manage                                  | Good to know                                       |
| ------------------- | ------------------------------------------------ | -------------------------------------------------- |
| Virtual machine     | The operating system and everything above it     | Full control, more work                            |
| Container           | A packaged copy of your app and its dependencies | Runs the same way on your laptop and in production |
| Serverless function | Only your code                                   | The provider starts copies when requests arrive    |

"Serverless" does not mean there are no servers. It means someone else operates them, and you cannot assume anything kept in memory will still be there for the next request.

## From experience

When something is broken, ask two questions first: "Did the request reach the server?" and "What did the server answer?" Logs and status codes answer both, and they save hours of guessing.

## Common mistakes

- **Thinking a backend is a database.** The database stores data. The backend decides who may read or change it, and how.
- **Thinking a backend needs a web page.** Many backends serve only mobile apps or other servers.
- **Keeping important data in a variable.** It disappears when the program restarts.

## Check yourself

1. In the restaurant picture, what plays the role of the database?
2. Change the program so that `/time` returns the current time.
3. You request `/bye` from the server above. Which status code comes back, and why?
