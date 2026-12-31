---
title: 'Proxy: before the page is reached'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Sometimes you want to do something **before** a page is built at all: send somebody away, count something, or set a header. For this there is the file `proxy.ts`.

Until version 15, it was called `middleware.ts`. In older tutorials, you will still see this name.

## Think of the doorman

In front of a club stands a doorman. They throw a quick look at everybody: "You have a wristband? Go in. You have none? The cash desk is over there." They do not check whether the wristband is **real**. That would take too long, and there would be a long queue. This is done inside.

`proxy.ts` is this doorman: quick and rough.

## An example

The file stands in the **main folder**, next to `app`:

```ts
// proxy.ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const hasCookie = request.cookies.has("session");

  if (!hasCookie) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/staff/:path*"],
};
```

```tsx
// app/staff/page.tsx
export default function StaffPage() {
  return <h1>For the staff</h1>;
}
```

```tsx
// app/login/page.tsx
export default function LoginPage() {
  return <h1>Log in</h1>;
}
```

- **`proxy`** runs for every request that fits.
- **`NextResponse.next()`** means: "Go on in."
- **`NextResponse.redirect(...)`** sends somebody to another address.
- **`matcher`** says for which addresses it applies. `/staff/:path*` means `/staff` and everything below it.

Without a `matcher`, it runs for **everything**, even for pictures. So always write one.

## This is not a real protection!

Look closely: we only check whether a cookie **exists**. Anybody can create a cookie called `session` in their browser. The doorman lets them in.

The real check happens inside, with `requireStaff()` from the last note. The proxy is only a **comfort**: somebody without a cookie is sent to the login at once, before the page is built.

> Remember: **the proxy may send away, but it may never be the only protection.**

## What else is it good for?

- **Language:** send visitors from `/` to `/en` or `/de`.
- **Headers** for security on all pages.
- **Trying two versions:** half of the visitors see page A, and the others page B.
- **Old addresses** with a complicated pattern. For simple ones, `redirects` in `next.config.ts` is better.

Showing another page **without changing the address** is called a *rewrite*:

```ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  return NextResponse.rewrite(new URL("/closed", request.url));
}
```

The visitor still sees `/menu` in the address, but gets the content of `/closed`. This is useful for "We are closed today".

## What does not belong there?

The proxy runs **before every page**. If it is slow, everything is slow. So:

- no questions to a slow database,
- no loading from other services,
- no long calculations.

`"use cache"` does not work there either.

Ask yourself each time: could it also be done in the page, in the layout or in the settings? If yes, do it there. **Most apps need no `proxy.ts` at all.**

## Common mistakes

- **The proxy as the only protection.** The pages and actions must check for themselves.
- **An endless circle:** the login page is also in the `matcher`. Then the proxy sends people from `/login` to `/login`, again and again.
- **No `matcher`.** The proxy then also runs for pictures and scripts.
- **The file is in the folder `app`.** It belongs next to it.
- **The name `middleware.ts`** from old instructions.

## Check yourself

1. When does `proxy.ts` run?
2. Why is the check of a cookie in the proxy not enough?
3. What does the `matcher` do?
4. What happens if `/login` itself is protected by the proxy?

## Answers

1. Before a page or a Route Handler is reached.
2. Anybody can create a cookie with this name. The proxy does not check whether it is valid.
3. It limits the proxy to certain addresses.
4. An endless circle: everybody without a cookie is sent to `/login` again and again.
