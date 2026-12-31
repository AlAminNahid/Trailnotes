---
title: Going live
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Your app works on your computer. Now everybody should see it. This step is called **deployment**. It is easier than you think.

## Think of opening day

Before a café opens, the owner checks everything: is the electricity on, is the sign up, does the till work, and where is the fire extinguisher? This note is this list.

## First: does it build?

```bash
npm run build
npm run start
```

Click through your app. Whatever does not work here will not work on the internet either. Look at the list of pages, too. Is there one with `ƒ` that you did not expect?

## Where?

| | A platform such as Vercel | Your own server |
| --- | --- | --- |
| Effort | Very small | You take care of everything |
| HTTPS, address, scaling | Done for you | By hand |
| Costs | Free at the beginning, then by use | Fixed |
| Permanent disk (SQLite) | No | Yes |
| Good for | Most projects | If you want full control |

**Vercel** is the company behind Next.js, so everything works there without any settings. Others can do it too, such as Netlify, Cloudflare, Railway, Render and Fly.io. In the end, Next.js needs only one thing: **a place where Node.js runs.**

## The way with a platform

1. Put your code on **GitHub**.
2. Create an account at the platform, and choose "New project".
3. Select your repository. It recognises Next.js by itself.
4. Enter your **environment variables**. This is the step that people forget most often.
5. Press "Deploy". After about two minutes, you have an address.

From now on, it goes by itself: **every `git push` publishes the new version.**

And the best thing: for every other branch, you get a **preview** with its own address. So you can show somebody a change before everybody sees it.

## The way with your own server

On a rented Linux server with Node.js:

```bash
git clone https://github.com/your-name/coffee-shop.git
cd coffee-shop
npm ci
npm run build
npm run start
```

`npm ci` installs exactly the versions from `package-lock.json`.

You also need:

- a **process manager** (such as systemd or PM2) that starts your app again after a crash,
- a **reverse proxy** (such as Caddy or Nginx) for HTTPS,
- a plan for updates and backups.

Do you remember the note *How a backend works*? There you find what each of these does.

Many people pack their app into a **Docker container**. For this, write `output: "standalone"` into `next.config.ts`. Next.js then collects only the files that are really needed.

## The database

- Use a **separate** database for the internet, and not the one from your computer.
- Choose the **same region** as for your server.
- Check whether there are automatic **backups**, and try once to restore one.

## Your own address

You buy a domain, such as `bean-and-cup.com`, at a provider. At your platform, you enter it, and it tells you which DNS records you need. After some minutes, sometimes hours, it works. HTTPS comes automatically.

## What do you need to know after the start?

You are not sitting next to your visitors. So you need eyes and ears:

- **Errors:** a service such as **Sentry** reports to you when something breaks.
- **Log:** everything that you write with `console.log` or `console.error` on the server appears in the log of your platform. Never write passwords or private data there.
- **Is it reachable?** A free monitor calls your page every few minutes and tells you if it is down.

## If something goes wrong

Stay calm. On a platform, you can go back to the **previous version** with one click. So the order is: **first go back, then search for the mistake.**

## The list for opening day

**Works**

- [ ] `npm run build` runs without errors.
- [ ] All environment variables are entered.
- [ ] Forms, login and emails work on the real address.

**Safe**

- [ ] No secret is in the code or begins with `NEXT_PUBLIC_`.
- [ ] Every Server Action and every API checks the data **and** the person.
- [ ] There is a backup of the database.

**Friendly**

- [ ] There is an `error.tsx` and a `not-found.tsx`.
- [ ] Every page has a title, a description and a preview picture.
- [ ] It works on a phone and with the keyboard.

**Legal**

- [ ] Imprint and privacy policy, if they are required in your country.
- [ ] You ask for permission before you use cookies for statistics or advertising.

## Keeping it up to date

Next.js publishes new versions often, and some of them close **security holes**. Look for updates at least once a month:

```bash
npm outdated
npm install next@latest react@latest react-dom@latest
```

For big jumps, such as from 16 to 17, read the upgrade guide first. There is a tool that changes a lot for you: `npx @next/codemod@latest upgrade`.

## Common mistakes

- **Forgetting the environment variables.**
- **SQLite on a platform without a permanent disk.** After some time, the data is gone.
- **Waiting until everything is perfect.** Publish early, and show it to a few people. You learn more from this than from another month alone.
- **Never updating.**

## Check yourself

1. What do you do before every deployment?
2. Your app works at home, but not on the platform. What do you check first?
3. After publishing, everything is broken. What is your first step?
4. What does Next.js need at least from a server?

## Answers

1. `npm run build` and `npm run start`, and click through the app.
2. The environment variables.
3. Go back to the previous version. Then search for the mistake.
4. A place where Node.js runs.
