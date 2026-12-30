---
title: How a backend works
reviewed: 2026-12-30
reviewEveryMonths: 6
---

In the last note, the browser and the server were on the same laptop. In real life they may be thousands of kilometres apart. This note follows **one request** on its way from your browser to the backend and back.

Do not try to remember every name. Just understand the **order of the stops**.

## Think of visiting a big office

You want to talk to Mina, who works in a big office building.

1. You look up the **address** of the building.
2. You make sure it is **really the right building**.
3. A **guard** at the gate decides whether you may enter.
4. The **reception desk** sends you to the right room.
5. **Mina** listens and answers you.
6. You go **home** with the answer.

A request makes the same journey:

| Stop | In the office | On the internet |
| --- | --- | --- |
| 1 | Address book | **DNS** |
| 2 | Checking that the building is real | **HTTPS** |
| 3 | The guard | **Firewall** |
| 4 | The reception desk | **Reverse proxy** |
| 5 | Mina | **Your backend code** |
| 6 | Going home with the answer | **The response** |

Now we walk through it. Imagine that you open `https://pizza.example.com/menu`.

## Stop 1: DNS finds the address

Computers do not know names. They know **IP addresses**, which are numbers such as `203.0.113.10`.

**DNS** is the address book of the internet. Your browser asks: "What is the number of `pizza.example.com`?", and DNS answers: "`203.0.113.10`".

Your computer remembers the answer for a while, so it does not have to ask every time. This is also why a change of address is not seen by everybody at once.

## Stop 2: HTTPS makes it safe

Without protection, anybody between you and the server could read your messages, like a postcard. **HTTPS** puts the message in a locked envelope. It does two things:

- It **encrypts** the message, so nobody on the way can read it.
- It **proves** that you are talking to the real `pizza.example.com`. The server shows a **certificate**, which is like an ID card for websites.

Certificates run out after some time and must be renewed. This should happen automatically, because they are getting shorter. For example, [Let's Encrypt](https://letsencrypt.org/2025/12/02/from-90-to-45), which gives out free certificates, is going from 90 days to 45 days by 2028.

## Stop 3: the firewall guards the gate

A **firewall** is the guard. It has a list of ports (remember, the room numbers) that visitors may use. For a normal web server:

| Port | Used for | Open to |
| --- | --- | --- |
| 443 | HTTPS, the normal website | Everybody |
| 80 | HTTP, only to send people on to HTTPS | Everybody |
| 22 | Remote login for the developer | Only you |
| The database port | The database | **Nobody outside** |

If your server works but nobody can reach it, look here.

## Stop 4: the reverse proxy is the reception desk

One computer can run several programs: the pizza backend, a blog and an admin tool. The **reverse proxy** stands in front of them and sends each visitor to the right one.

```text
pizza.example.com  --+                         +--> pizza backend (port 3000)
                     +--> reverse proxy (443) -+
blog.example.com   --+                         +--> blog          (port 4000)
```

It usually looks after the HTTPS certificate too, so your own code does not have to. Two well-known programs for this job are **Nginx** and **Caddy**.

Why "reverse"? A normal proxy stands in front of the *visitors*. This one stands in front of the *servers*.

## Stop 5: your code runs

Now the request reaches your backend, the code from the last note. It does what you already know: it looks at the path, reads the menu from the database and creates an answer.

There is one new question: what if your program crashes at 3 a.m.? On a real server, a helper watches it and starts it again. It is called a **process manager**. If you use a hosting platform, the platform does this for you.

## Stop 6: the answer goes back

The answer travels back through the same stops. Its **status code** tells the browser how it went. The first digit is the most important:

| Code | Meaning | Who should act? |
| --- | --- | --- |
| **2**00 | Fine | Nobody |
| **4**04 | "You asked for something I do not have" | The one who asked |
| **5**00 | "I made a mistake" | The backend developer |
| **5**02 | The reception desk says: "Nobody answers in that room" | The backend developer. The program is probably not running |

## See the journey yourself

Open any website and press **F12**. Choose the **Network** tab and reload the page. Click on the first line. You can see the address, the port, the status code and how long it took.

## Do I have to set all this up?

No, not at the beginning. Platforms such as **Render**, **Railway** and **Vercel** do stops 1 to 4 mostly for you. You give them your code, and they give you an `https://` address.

So why learn it? Because one day something will not work, and then you must know **where to look**:

| What you see | Look at |
| --- | --- |
| "This site can't be reached", and the page says that the address was not found | DNS |
| "Your connection is not private" | The certificate |
| It loads for a long time and then gives up | The firewall, or the server is off |
| 502 | Your program is not running |
| 500 | A mistake in your code. Read the logs |
| 404 | The path is wrong |

This table will save you many hours. Always check in this order, from the first stop to the last.

## Two more names you will hear

- A **load balancer** is used when you have several copies of your backend. It shares the visitors between them, like a waiter who fills all the tables equally.
- A **CDN** keeps copies of your images and files in many countries, so they arrive faster.

You can learn more about both in the *System Design* subject.

## Common mistakes

- **Searching for a mistake in the code when the request never arrived.** First look whether the server saw it.
- **Opening the database port to the internet.** Only your backend should talk to the database.
- **Sending a friend a `localhost` link.** On their computer, `localhost` means *their* computer.

## Check yourself

1. What does DNS do?
2. Your friend can open your website, but the browser says "Your connection is not private". Which stop do you check?
3. You see a 502. What is probably wrong?
4. Why should the database port be closed?

## Answers

1. It turns a name such as `pizza.example.com` into an IP address, like an address book.
2. Stop 2, HTTPS. The certificate has probably run out, or it belongs to another name.
3. The reverse proxy is working, but your program behind it does not answer. Look whether it is running, and read its logs.
4. Only the backend needs it. If it is open, strangers on the internet can try to log in to your database.
