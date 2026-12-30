---
title: Setting up React
reviewed: 2026-12-30
reviewEveryMonths: 6
---

A browser does not understand JSX. So you need a tool that turns it into normal JavaScript. We use **Vite**, which you already know from the last subjects. It takes five minutes.

## Think of a furnished flat

You could buy every chair and every lamp yourself. Or you move into a furnished flat, and everything is already there. The Vite template is such a flat: a small React project that works at once.

## Create the project

```bash
npm create vite@latest coffee-app -- --template react-ts
cd coffee-app
npm install
npm run dev
```

- `coffee-app` is the name of your folder.
- `react-ts` means: React with TypeScript.
- `npm run dev` starts it. Open the address from the terminal, usually `http://localhost:5173`.

The first command may ask you something. Press Enter to take the suggestion.

## What is in the folder?

```text
coffee-app/
├── index.html          the only HTML page. It is nearly empty
├── package.json        your packages and commands
├── vite.config.ts      settings of Vite
├── public/             files that are copied as they are, such as pictures
└── src/
    ├── main.tsx        the start: puts React into the page
    ├── App.tsx         your first component
    └── index.css       styles for everything
```

You will spend nearly all your time in `src`.

### `index.html`: one empty box

```html
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
```

React fills this one box with your whole app.

### `main.tsx`: the start button

```tsx
// src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

In words: "Find the box `root`, and show the component `App` in it." You rarely change this file.

**`StrictMode`** is a helper while you develop. It runs some things **twice** to find mistakes early. So do not be surprised if a `console.log` appears twice. In the finished app, this does not happen.

### `App.tsx`: here you begin

Delete everything in it, and write this:

```tsx
// src/App.tsx
export default function App() {
  return <h1>Hello, Bean &amp; Cup!</h1>;
}
```

Save, and look at the browser. The page changed **without a reload**. This is called *hot reload*, and you will love it.

## Add Tailwind

Our projects use Tailwind for the look. Stop the server with Ctrl+C and install it:

```bash
npm install tailwindcss @tailwindcss/vite
```

Then add it to `vite.config.ts`:

```js
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

Delete everything in `src/index.css`, and write only this line:

```css
@import "tailwindcss";
```

Start it again with `npm run dev`.

## Useful helpers

- **React Developer Tools** is an extension for your browser. In DevTools, you get a new tab that shows your components and their data. Install it now. You will need it often.
- **VS Code** needs nothing extra. It understands `.tsx` files.
- **`npm run lint`** looks for typical mistakes in your code.
- **`npm run build`** checks the types and creates the finished files in the folder `dist`.

## Vite or Next.js?

| | Vite | Next.js |
| --- | --- | --- |
| **What is it?** | A tool that builds your React app | A framework around React |
| **Where does it run?** | Only in the browser | In the browser **and** on a server |
| **Good for** | Learning, dashboards, tools behind a login | Websites that should be found by Google, shops, complete products |

For learning React, Vite is better, because there is less around it. Everything that you learn here you will also need in Next.js.

## Common mistakes

- **Opening `index.html` with a double click.** You see a white page. You need `npm run dev`.
- **The terminal is in the wrong folder.** Do not forget `cd coffee-app`.
- **A white page and no message.** Press F12 and look into the Console. The reason is nearly always there.
- **Changing `index.html` to add text.** The content belongs into the components.

## Check yourself

1. What does `npm run dev` do?
2. Which file is your first component?
3. A `console.log` appears twice. Is your app broken?
4. Why is `index.html` nearly empty?

## Answers

1. It starts the project on your computer and updates the page as soon as you save.
2. `src/App.tsx`.
3. No. `StrictMode` runs some things twice while you develop.
4. React creates the content and puts it into the box `root`.
