---
title: "shadcn/ui: ready-made components"
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You can build a button. But a window that opens over the page is hard: it must close with Escape, keep the keyboard inside and tell a screen reader what happens. **shadcn/ui** gives you such components, and their code becomes **your** code.

## Think of a recipe

- **A normal library** is a finished cake from the shop. It is quick, but you cannot take out the sugar.
- **shadcn/ui** is a recipe with all the ingredients. You get it into your own kitchen, and you can change everything.

A command **copies** the components into your folder `src/components/ui`. You can open, read and change every file.

## What is behind it?

You already know most of the parts:

| Part | What does it do? |
| --- | --- |
| **React and TypeScript** | The components themselves |
| **Tailwind** | The look |
| **Base UI** | The difficult behaviour: keyboard, focus, screen readers. It has no look of its own |
| **`cva`** | A table of looks, such as "outline" or "small" |
| **`cn`** | Puts class names together |

Base UI stays a normal package in `node_modules`. Only the top layer, the look, is copied to you.

## Set it up

You need a Vite project with Tailwind, as in *Setting up React*. shadcn/ui also wants short paths: `@/components/…` means "from the folder `src`". Both TypeScript and Vite must know this.

**1. Tell TypeScript.** Add this to `compilerOptions` in **both** `tsconfig.json` and `tsconfig.app.json`. If `tsconfig.json` has no `compilerOptions` yet, create it:

```json
"compilerOptions": {
  "paths": { "@/*": ["./src/*"] }
}
```

**2. Tell Vite.** First run `npm install -D @types/node`. Then change the settings:

```ts
// vite.config.ts
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
```

**3. Start shadcn/ui:**

```bash
npx shadcn@latest init
```

It asks which component library you want. Take **Base UI**, the recommended one, and then a look that you like. This note uses *Nova*.

**4. Get the first components:**

```bash
npx shadcn@latest add button dialog field input
```

Now look into `src/components/ui`. There are your new files. Two more came along, `label.tsx` and `separator.tsx`, because `field` needs them.

In a new Next.js project, steps 1 and 2 are already done.

## Your first button

```tsx
// src/App.tsx
import { Button } from "@/components/ui/button";

export default function App() {
  return (
    <main className="flex gap-2 p-6">
      <Button onClick={() => alert("Ordered!")}>Order</Button>
      <Button variant="outline">Look at the menu</Button>
      <Button variant="destructive" size="sm">Delete</Button>
      <Button disabled>Sold out</Button>
    </main>
  );
}
```

- **`variant`** chooses the look, and **`size`** the size.
- Everything else, such as `onClick` and `disabled`, works as on a normal button.

## Read the code

Open `src/components/ui/button.tsx`. The long class names look frightening. But the plan is the same as in your own button from *Styling in React*. Here it is, much shorter:

```tsx
// src/components/simple-button.tsx
import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const looks = cva("rounded-lg font-medium", {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground",
      outline: "border border-border bg-background",
    },
    size: {
      default: "h-8 px-3",
      lg: "h-10 px-5",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

type Props = ComponentProps<"button"> & VariantProps<typeof looks>;

export function SimpleButton({ variant, size, className, ...rest }: Props) {
  return <button type="button" className={cn(looks({ variant, size }), className)} {...rest} />;
}
```

- **`cva`** gets the classes that are always there, and then a table for each choice. `looks({ size: "lg" })` gives back the right class names.
- **`VariantProps`** makes the types from the table. A wrong `variant` is an error in your editor.
- **`cn`** joins class names. If two of them fight, **the last one wins**: `cn("px-3", "px-8")` gives `px-8`. So `className` from outside always works.

## A window that asks first

```tsx
// src/components/cancel-order.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function CancelOrder({ onCancel }: { onCancel: () => void }) {
  const [open, setOpen] = useState(false);

  function handleCancel() {
    onCancel();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>Cancel order</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel this order?</DialogTitle>
          <DialogDescription>We have not started your latte yet.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Keep it</DialogClose>
          <Button variant="destructive" onClick={handleCancel}>Yes, cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

One big component is made of many small ones. Read it like HTML:

- **`DialogTrigger`** opens the window, and **`DialogClose`** closes it.
- **`render={<Button … />}`** means: "Be this button". Without it, you would get a plain button without a look.
- **`DialogTitle`** is not only big text. A screen reader reads it when the window opens. Never leave it out.
- **`open` and `onOpenChange`** connect the window to your state. You need them here because *you* close it after the work is done.

Try it without a mouse: Tab, Enter, Escape. The keyboard stays inside the window, and afterwards you are back on the button. You wrote no code for this.

## A field with an error message

```tsx
// src/components/name-form.tsx
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function NameForm() {
  const [error, setError] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    setError(name.length < 2 ? "Please enter your name" : "");
  }

  return (
    <form onSubmit={handleSubmit} className="grid max-w-sm gap-4">
      <Field data-invalid={error !== ""}>
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input id="name" name="name" aria-invalid={error !== ""} aria-describedby="name-help name-error" />
        <FieldDescription id="name-help">We call it when your drink is ready.</FieldDescription>
        <FieldError id="name-error">{error}</FieldError>
      </Field>
      <Button type="submit">Send</Button>
    </form>
  );
}
```

`data-invalid` turns the text of the field red, and `aria-invalid` gives the input a red border. **Checking the data is still your job.** shadcn/ui only shows the result.

Do not forget **`type="submit"`**. The button from Base UI is a normal button and does not send a form by itself.

## Change the colours

The components never say "brown" or "black". They say **`primary`**: the main colour. What this is stands in your `src/index.css`:

```css
:root {
  --primary: oklch(0.473 0.137 46.2);
  --primary-foreground: oklch(1 0 0);
}

.dark {
  --primary: oklch(0.879 0.169 91.6);
  --primary-foreground: oklch(0.205 0 0);
}
```

Find these four lines in your file, and change only them. Now every main button is coffee brown.

- The colours come in **pairs**. `primary` is the surface, and `primary-foreground` is the text on it. Always change both, and check the contrast.
- You can use them too: `bg-primary`, `text-muted-foreground`, `border-border`.
- **Dark mode** is a second set of the same names. It is active when the `<html>` element has the class `dark`:

```tsx
// src/components/dark-button.tsx
import { Button } from "@/components/ui/button";

export function DarkButton() {
  return (
    <Button variant="ghost" onClick={() => document.documentElement.classList.toggle("dark")}>
      Light or dark
    </Button>
  );
}
```

## Add a look of your own

The file belongs to you. Do you need a green button? Write one more line in the `variant` table in `button.tsx`:

```tsx
success: "bg-green-700 text-white hover:bg-green-800",
```

Now `<Button variant="success">` works, and your editor suggests it.

And if a new version comes out later? Nothing changes by itself, because the file is yours. This command shows you the differences without changing anything:

```bash
npx shadcn@latest add button --diff
```

## Old and new examples

shadcn/ui can stand on different libraries. For years this was **Radix UI**, so you will see it in many projects and tutorials. The biggest difference:

| Radix UI | Base UI |
| --- | --- |
| `<DialogTrigger asChild><Button>Open</Button></DialogTrigger>` | `<DialogTrigger render={<Button />}>Open</DialogTrigger>` |

Look into `components.json`. If `style` starts with `base-`, use `render`. If it starts with `radix-`, use `asChild`. On the shadcn/ui website, you can choose the right version for each component.

## When do you use it?

| Your situation | Good choice |
| --- | --- |
| Dialogs, menus, date pickers, search lists | shadcn/ui |
| A dashboard or a tool that must be ready soon | shadcn/ui |
| A card, a badge, a simple headline | Build it yourself. It is five lines |
| You are still learning React | Build it yourself first, then compare |

Get only the components that you need. Each file is code that you must look after.

## Common mistakes

- **`asChild` in a Base UI project.** Old examples and AI helpers often write it. Use `render`.
- **A button in a form without `type="submit"`.** Nothing happens when you click.
- **A dialog without a `DialogTitle`.** Then a screen reader cannot say what the window is about.
- **Fixed colours such as `bg-white`.** In dark mode, they stay white. Take `bg-background`.
- **`add` with `--overwrite`.** It replaces your file, and your own changes are gone. Commit first.
- **A button that is really a link.** To go to another page, use a real link and give it the look: `<a href="/menu" className={buttonVariants()}>Menu</a>`.

## Check yourself

1. What is the difference between shadcn/ui and a normal component library?
2. What does `cn("px-3", "px-8")` give back, and why is this useful?
3. You want all main buttons in blue. Where do you change this?
4. You find an example with `asChild`, but your `components.json` says `base-nova`. What do you do?

## Answers

1. A normal library stays in `node_modules`, and you only use it. shadcn/ui copies the code into your project, so you can read and change it.
2. `px-8`. The last class wins, so a component can have its own spacing, and you can still change it from outside.
3. In the CSS file: `--primary` and `--primary-foreground`, for light and for dark. You do not touch the buttons.
4. Write it with `render`: `<DialogTrigger render={<Button />}>Open</DialogTrigger>`.
