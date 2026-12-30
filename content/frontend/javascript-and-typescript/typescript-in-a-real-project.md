---
title: TypeScript in a real project
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You can now read and write TypeScript. In a real project, there are a few more things: the settings, types for foreign packages, and the question of how strict you want to be.

## Think of a seat belt

In a car, you can leave the seat belt open. It is more comfortable, and most of the time nothing happens. But a seat belt helps only if you wear it **always**. It is the same with the strict settings of TypeScript.

## The settings: `tsconfig.json`

Every TypeScript project has this file. For a project with Vite, this is a good start:

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "preserve",
    "moduleDetection": "force",
    "allowImportingTsExtensions": true,
    "lib": ["esnext", "dom", "dom.iterable"],
    "types": ["vite/client"],
    "noUncheckedIndexedAccess": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true
  },
  "include": ["src"]
}
```

| Setting | In simple words |
| --- | --- |
| `strict` | Check everything carefully |
| `noEmit` | Only check. Vite creates the files |
| `target`, `module` | Use modern JavaScript |
| `lib` | Which built-in things there are. `dom` is the browser |
| `types` | Load extra types, here from Vite |
| `noUncheckedIndexedAccess` | A place in a list could be empty |
| `verbatimModuleSyntax` | Write `import type` for types |
| `erasableSyntaxOnly` | Only syntax that can simply be removed |

Do not learn this by heart. Most tools create the file for you.

**Good to know:** since TypeScript 6, `strict` is switched on even if you do not write it. In older projects, it may be off.

## Why `strict` is so important

Without `strict`, TypeScript allows exactly the two most common mistakes: something is missing (`null` and `undefined`), and types that nobody has written down (`any`). With it, you see them.

In an old project, `strict` can show hundreds of errors at once. Then go step by step, one folder after another.

## The empty place in a list

Do you remember? With the normal settings, TypeScript does not warn you about `drinks[10]`. With `noUncheckedIndexedAccess`, it does:

```text
const drinks = ["Latte", "Tea"];
drinks[10].toUpperCase();
           ~~~~~~~~~~~
Object is possibly 'undefined'.
```

It means a little more work, and it saves you from many crashes.

## Types for foreign packages

You install a package. Where do its types come from? There are three cases:

1. **They are included.** This is normal today. You do not have to do anything.
2. **They are in an extra package.** Then you see "Could not find a declaration file". Install the types:

```bash
npm install -D @types/lodash
```

3. **There are none.** Then you can write a small description yourself, or take another package.

For Node.js itself, the types are in `@types/node`. Since TypeScript 6, you also have to name such packages in the setting `types`, for example `"types": ["node"]`.

## Checking in the daily work

Vite and Node.js only remove the types. So your site can start **although there are type errors**. That is why the check must be a step of its own. In `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "check": "tsc",
    "build": "tsc && vite build"
  }
}
```

`tsc && vite build` means: "Check first. Build only if there is no error." So a type error can never reach your visitors.

## From JavaScript to TypeScript

You do not have to change everything on one day:

1. Install TypeScript and create the `tsconfig.json`. With `"allowJs": true`, both kinds of files may stand next to each other.
2. Start with a **small** file that needs no others, such as `money.js`. Rename it to `money.ts`.
3. Repair what is red. Do not write `any` to be finished quickly.
4. Take the next file.

You can even use the check without changing the file name. Write `// @ts-check` in the first line of a JavaScript file, and VS Code will help you there too.

## What you can leave out: `enum`

In older code, you will see this:

```text
enum Size {
  Small,
  Large,
}
```

It is one of the few things in TypeScript that are **more** than a label: real code must be created from it. Node.js cannot run it directly. Use a union type, which does the same job and is simpler:

```ts
type Size = "small" | "large";

const size: Size = "small";
console.log(size);
```

```text
small
```

## `as`: "I know better"

```ts
const text: unknown = "Latte";
const drink = text as string;
console.log(drink.length);
```

```text
5
```

`as string` means: "Trust me, this is a text." TypeScript believes you **without checking**. If you are wrong, the program breaks later. Before you write `as`, ask yourself whether a real check is possible. Good code has very few of them.

If you have to ignore one single line, use `// @ts-expect-error` with a reason. It is better than `// @ts-ignore`, because it tells you when it is no longer needed.

## How strict is good?

A few habits that pay off:

- **Types at the borders.** Describe exactly what comes in and goes out: parameters, results, data from the server. Inside a function, TypeScript usually finds everything by itself.
- **Foreign data is `unknown`** until you have checked it.
- **If a type gets very complicated, the code is often too complicated.** Make it simpler.
- **The types serve you.** You do not serve the types.

## Common mistakes

- **Switching `strict` off** because there are so many errors. They are real.
- **`any` and `as` everywhere.** Then you have the work of TypeScript without its use.
- **Forgetting the check** before publishing. `vite build` alone does not check the types.
- **A `tsconfig.json` copied from the internet** with 40 settings that nobody understands.

## Check yourself

1. What does `strict` do?
2. Your site starts although there is a type error. Why?
3. A package has no types. What do you try first?
4. Why is a union type better than an `enum`?

## Answers

1. It switches on the careful checks, for example for missing values and for forgotten types.
2. Vite and Node.js only remove the types. Only `tsc` or your editor checks them.
3. `npm install -D @types/name-of-the-package`.
4. It is only a label that is removed. No extra code is needed, and Node.js can run the file directly.
