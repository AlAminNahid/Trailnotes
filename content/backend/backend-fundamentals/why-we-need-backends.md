---
title: Why we need backends
reviewed: 2026-12-26
reviewEveryMonths: 12
---

An application used by one person on one device can often work with no backend at all. A calculator does not need one. The moment people **share information**, or someone must **enforce rules**, you need a place that everyone uses and no single user controls.

## One tap on "like"

You like a friend's photo, and a moment later your friend gets a notification. In between:

```text
Your phone ── "like photo 42" ──▶ Backend
                                    ├─ Who is this? (check the login)
                                    ├─ May they see photo 42?
                                    ├─ Already liked? Do not count twice
                                    ├─ Save the like in the database
                                    └─ Notify the owner ──▶ Friend's phone
```

Your phone cannot do this alone. It does not hold your friend's data, and it cannot be allowed to edit it.

## The five reasons

### 1. Data that outlives a device

If data lives only on your phone, losing the phone loses the data. A backend keeps it in a database, so you can sign in from anywhere.

### 2. Data that people share

Messages, orders, bookings and leaderboards involve many users looking at the same facts. There must be one trusted copy.

### 3. Identity and permissions

Two different questions:

- **Authentication:** who are you?
- **Authorization:** what are you allowed to do?

Both must be decided somewhere the user cannot tamper with.

### 4. Rules that must always hold

"A seat can be sold once." "You cannot withdraw more than your balance." If the rule is checked only on the user's device, it is only a suggestion.

### 5. Work that happens without you

Sending a reminder at 8 a.m., processing a video or charging a subscription should not depend on anyone keeping a tab open.

## The like button, in code

```js
import { createServer } from "node:http";

const sessions = { "token-sara": "sara", "token-ali": "ali" };
const likes = new Map([["42", new Set()]]); // photo id -> who liked it

createServer((req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };

  const match = req.url.match(/^\/photos\/(\d+)\/like$/);
  if (req.method !== "POST" || !match) return send(404, { error: "Not found" });

  const token = (req.headers.authorization ?? "").replace("Bearer ", "");
  const user = sessions[token];
  if (!user) return send(401, { error: "Please sign in" });

  const who = likes.get(match[1]);
  if (!who) return send(404, { error: "No such photo" });

  who.add(user); // a Set cannot hold the same user twice
  send(200, { likes: who.size });
}).listen(3000);
```

```bash
curl -X POST -H "Authorization: Bearer token-sara" http://localhost:3000/photos/42/like
```

```text
{"likes":1}
```

Send it again and the answer is still `1`. Send it without the header:

```bash
curl -X POST http://localhost:3000/photos/42/like
```

```text
{"error":"Please sign in"}
```

Notice that the client never says "I am Sara". It presents a token, and the **server** works out who that is. A real application uses a proper login system and a database; the tokens and memory here are only for learning.

## Do you always have to write one?

**Backend-as-a-service** products such as Supabase and Firebase give you a database, login and file storage ready to use. The backend still exists: someone else runs it, and you state the rules, such as "a user may edit only their own rows".

| Choose                       | When                                                     |
| ---------------------------- | -------------------------------------------------------- |
| A ready-made backend service | Standard features, small team, you want to move fast     |
| Your own backend code        | Complex rules, several integrations, full control needed |

Many products use both. Payments, secret keys and complicated rules usually go into your own server code, or into server functions offered by the service.

## From experience

A backend is mostly about **data**: receiving it, checking it, storing it and handing it to the right people. When a new feature confuses you, ask what data moves, who may see it and what must never happen to it.

## Common mistakes

- **Trusting what the client says about itself**, such as a `userId` or `isAdmin` field in the request.
- **Assuming a ready-made service is secure by default.** You still have to write the access rules.
- **Building a backend for an app that needs none.** Every server must be paid for, watched and updated.

## Check yourself

1. Which of the five reasons apply to a ride-booking app?
2. What is the difference between authentication and authorization?
3. In the code, why is a `Set` used instead of a counter?
