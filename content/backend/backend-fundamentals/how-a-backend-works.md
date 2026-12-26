---
title: How a backend works
reviewed: 2026-12-26
reviewEveryMonths: 6
---

When you open `https://api.example.com/users`, your request passes through several stops before your code sees it. Knowing those stops tells you where to look when something fails.

## The whole journey

```text
Browser
  │ 1. DNS: which IP address is api.example.com?
  │ 2. Connect and set up encryption (HTTPS)
  ▼
Firewall            3. Is this port allowed in?
  ▼
Reverse proxy       4. Which application should get this?
  ▼
Your application    5. Run the code, ask the database
  ▼
Response            6. Travels back the same way
```

This is the classic setup on a single server. The names change between providers, but the jobs stay.

## 1. DNS: from name to address

Computers find each other by IP address, not by name. The **Domain Name System** is the internet's directory. Two record types matter at the start:

| Record            | Points a name to |
| ----------------- | ---------------- |
| A (AAAA for IPv6) | An IP address    |
| CNAME             | Another name     |

Answers are **cached** for a time set by each record (its TTL), so a DNS change is not seen by everyone at once.

## 2. A secure connection

The browser opens a connection to that address, normally on port 443, and the two sides agree on encryption using **TLS**. The server proves who it is with a **certificate**. After this, people in between cannot read or quietly change the messages.

Certificates expire, so renewal should be automatic. Public certificate lifetimes are getting shorter: Let's Encrypt plans to move from 90 days to 45 days in stages, finishing in 2028. Nobody wants to renew by hand that often.

## 3. The firewall

A **firewall** decides which traffic may reach the machine. Cloud providers give you one (AWS calls it a security group). A typical web server allows:

- **443** for HTTPS.
- **80** for HTTP, usually only to redirect people to HTTPS.
- **22** for remote login, limited to trusted addresses.

Everything else stays closed, including your database port. If your server runs perfectly but nobody can reach it, check here early.

## 4. The reverse proxy

A **reverse proxy** is a server that stands in front of your application and passes requests to it. **Nginx** and **Caddy** are common choices. It can handle certificates, redirect HTTP to HTTPS, send different domains to different applications and spread traffic across several copies.

A trimmed Nginx example (a tool such as Certbot normally adds the certificate lines):

```nginx
server {
    listen 443 ssl;
    server_name api.example.com;

    ssl_certificate     /etc/ssl/example/fullchain.pem;
    ssl_certificate_key /etc/ssl/example/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host              $host;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

The application listens on port 3000 and only on `127.0.0.1`, so the outside world can reach it only through the proxy.

## 5. Your application

Now your code runs. Because a proxy is in the middle, your app sees the proxy's address as the caller. The original details arrive in headers:

```js
import { createServer } from "node:http";

createServer((req, res) => {
  console.log(req.method, req.url);
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      host: req.headers.host,
      forwardedFor: req.headers["x-forwarded-for"] ?? null,
      protocol: req.headers["x-forwarded-proto"] ?? "http",
    }),
  );
}).listen(3000, "127.0.0.1");
```

Pretend to be the proxy:

```bash
curl -H "X-Forwarded-For: 203.0.113.7" -H "X-Forwarded-Proto: https" http://localhost:3000/users
```

```text
{"host":"localhost:3000","forwardedFor":"203.0.113.7","protocol":"https"}
```

You just invented those headers, and the app believed you. That is why you trust `X-Forwarded-*` headers only when your own proxy set them.

In production something must also keep the program running and restart it after a crash: a process manager such as PM2 or systemd, or a container platform.

## 6. The response

The answer goes back with a **status code** (200 success, 404 not found, 500 server error), headers and usually a body.

A useful clue: **502 Bad Gateway** from the proxy often means the proxy is fine but your application behind it is down or not answering.

## What has changed, and what has not

- **HTTP/2 and HTTP/3** are widely used. HTTP/3 runs over QUIC, which uses UDP, so the firewall must allow UDP 443 as well. Your application code usually does not change, because the proxy or platform handles it.
- **Managed platforms** (such as Render, Railway, Fly.io or cloud container services) set up the certificate, proxy and restarts for you.
- **Serverless and edge functions** run your code when a request arrives, sometimes close to the user.
- A **CDN** or load balancer often sits before everything else to cache files and absorb traffic.

The stops still exist. You just configure fewer of them yourself.

## Common mistakes

- **Exposing the database to the internet.** Only your application should reach it.
- **Debugging code when the request never arrived.** Check DNS, firewall and proxy, in order.
- **Forgetting that `localhost` depends on where you are.** On the server it means the server, not your laptop.

## Check yourself

1. Your domain points to the right IP, but the browser times out. Name two things to check.
2. Why put a reverse proxy in front of an app instead of exposing port 3000?
3. You see a 502 error. Which part do you investigate first?
