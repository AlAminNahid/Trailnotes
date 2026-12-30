---
title: What is a backend?
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **backend** is the part of an app that you do not see. It runs on a computer somewhere else, waits for questions from the app, and sends back answers.

The part you **do** see and touch, such as a web page or a mobile app, is called the **frontend**.

## Think of a restaurant

You sit at a table, look at the menu and order a pizza. A waiter takes your order to the kitchen. The kitchen checks whether there is any dough left, makes the pizza and sends it out.

| In the restaurant | In an app |
| --- | --- |
| The table and the menu | The **frontend**: what you see |
| Your order | The **request** |
| The kitchen | The **backend**: where the work happens |
| The storeroom with the food | The **database**: where data is kept |
| The pizza on your plate | The **response** |

One thing is important: **you never walk into the kitchen.** You can only ask. The kitchen decides what you get.

## A real example

You open a food app and tap "Show menu". This is what happens:

1. The app on your phone sends a message: "Please give me the menu."
2. The backend receives the message.
3. The backend reads the menu from the database.
4. The backend sends the menu back.
5. The app shows it on your screen.

```text
Your phone  ---- "give me the menu" ---->  Backend  ---->  Database
Your phone  <--- pizza 8, soup 5 --------  Backend  <----  Database
```

It takes less than a second, so you do not notice it. Nearly every tap in nearly every app works like this.

## Two words you will meet every day

- The **client** is the one who asks. It is usually a browser or a mobile app.
- The **server** is the one who answers.

The client always starts. The server waits, like a kitchen waiting for orders.

People use the word "server" for two things: the **program** that answers, and the **computer** it runs on. Both are correct.

## How does the client find the server?

It needs two pieces of information, just like a letter:

- **The address** says which computer. For example, `example.com`.
- **The port** is a number that says which program on that computer. Think of the address as a building and the port as the **room number**.

In `http://localhost:3000/menu`, each part has a job:

| Part | Meaning |
| --- | --- |
| `http` | The language that both sides speak. It is called **HTTP** |
| `localhost` | The address. This special name means "my own computer" |
| `3000` | The port, the room number |
| `/menu` | What you want. It is called the **path** |

On normal websites you see no port, because the browser knows the usual one: 443 for secure pages (`https`).

## Build your first backend

You need [Node.js](https://nodejs.org), which runs JavaScript outside the browser. Take the version marked **LTS**.

Create a file with the name `server.mjs`:

```js
import { createServer } from "node:http";

// Our menu. A real app would keep it in a database.
const menu = [
  { name: "Pizza", price: 8 },
  { name: "Soup", price: 5 },
];

// This function runs once for every request.
const server = createServer((request, response) => {
  if (request.url === "/menu") {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify(menu));
  } else {
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: "Not found" }));
  }
});

server.listen(3000, () => console.log("Waiting on http://localhost:3000"));
```

Start it in your terminal:

```bash
node server.mjs
```

Now open `http://localhost:3000/menu` in your browser. You see:

```text
[{"name":"Pizza","price":8},{"name":"Soup","price":5}]
```

You have just built a backend. Your browser was the client. To stop the server, press Ctrl+C in the terminal.

## What does the code do?

Read it in small pieces:

1. **`createServer(...)`** makes a server. The function inside is the "kitchen": it runs every time somebody asks for something.
2. **`request`** is the question. `request.url` tells you what the client wants, here `/menu`.
3. **`response`** is the answer that you send back.
4. **`200`** and **`404`** are **status codes**, short numbers that say how it went. 200 means "all fine". 404 means "I do not have that".
5. **`JSON.stringify(menu)`** turns the list into text, because only text or raw data can travel over the network. This text format is called **JSON**, and almost every backend uses it.
6. **`listen(3000)`** says: "wait at port 3000".

Big backends have thousands of files, but they do the same three things: **listen, decide, answer**.

## What does a backend do all day?

- **Gives data:** "Here is the menu."
- **Takes data:** "I have saved your order."
- **Checks who you are:** "Please log in first."
- **Follows the rules:** "Sorry, the pizza is sold out."
- **Remembers:** your order is still there tomorrow.
- **Talks to other services:** it asks a payment company to charge your card.

## Where does the backend run?

While you learn, it runs on your own laptop. A real one must be on day and night, so it runs on a computer in a **data centre**. You rent it from a company. This is what people mean by "the cloud".

There are three common ways to rent. You do not need to choose now. Just know the names:

| Name | Think of it as |
| --- | --- |
| **Virtual machine** | Renting an empty kitchen. You set up everything yourself |
| **Container** | A food truck. Your app and everything it needs are packed together, so it works the same everywhere |
| **Serverless** | A cook who comes only when there is an order. You bring the recipe (your code), and the company does the rest |

"Serverless" still uses servers. You just do not look after them.

## Common mistakes

- **"The backend is the database."** No. The database is the storeroom. The backend is the kitchen that decides who gets what from it.
- **"A backend needs a website."** No. Many backends only serve mobile apps.
- **Keeping important data in a variable.** When the program stops, everything in its variables is gone. Important data belongs in a database.
- **Changing the code and seeing no difference.** Stop the server and start it again.

## Check yourself

1. In the restaurant, what is the database?
2. You open `http://localhost:3000/drinks` with the server above. What do you see, and which status code is it?
3. Add a path `/hours` that answers with `{"open":"10:00","close":"22:00"}`.
4. Who starts the conversation, the client or the server?

## Answers

1. The storeroom. It keeps things, but it does not decide anything.
2. `{"error":"Not found"}` with status 404, because the code knows only `/menu`.
3. Put this just above the line `} else {`, and restart the server:

```js
  } else if (request.url === "/hours") {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ open: "10:00", close: "22:00" }));
```

4. The client. The server waits until somebody asks.
