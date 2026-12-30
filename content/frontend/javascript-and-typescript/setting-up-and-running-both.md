---
title: Setting up and running both
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Before you can learn, you need a place to try things. It takes about ten minutes, and you do it only once.

## Think of a practice kitchen

A cook does not learn on the evening when the restaurant is full. They have a small kitchen where they can try, burn something and try again. You will now set up yours.

## The fastest way: the browser

Every browser can run JavaScript. Open any page, press **F12** and choose **Console**. Type this and press Enter:

```js
console.log("Hello!");
```

```text
Hello!
```

`console.log` means "show me this". You will use it all the time to look at a value.

The Console is good for one or two lines. For more, you need files.

## The real way: Node.js and an editor

You need two programs:

- **[Node.js](https://nodejs.org)** runs JavaScript outside the browser. Take the version marked **LTS**.
- **[VS Code](https://code.visualstudio.com)** is a free editor. It understands TypeScript without any extra setup.

### Your first JavaScript file

Create a folder with the name `practice` and open it in VS Code. Create the file `hello.js`:

```js
const name = "Mina";
console.log("Hello, " + name + "!");
```

```text
Hello, Mina!
```

Open the terminal in VS Code (menu **Terminal**, then **New Terminal**) and run it:

```bash
node hello.js
```

### Your first TypeScript file

Create `hello.ts`. The ending is `.ts` and not `.js`:

```ts
const name: string = "Mina";
console.log("Hello, " + name + "!");
```

```text
Hello, Mina!
```

Run it in the same way:

```bash
node hello.ts
```

New versions of Node.js can do this directly. (You need version 22.18 or newer. `node -v` shows yours.)

## A surprise: Node.js does not check your types

Make a mistake on purpose:

```ts
const price: number = "three"; // error
console.log(price);
```

```text
Type 'string' is not assignable to type 'number'.
```

VS Code draws a **red line** under it and shows the message above when you point at it. But if you run the file with `node`, it still prints `three`!

Why? Node.js only **removes** the types. It does not check them. So remember who does what:

| Who | Does what? |
| --- | --- |
| **VS Code** | Shows mistakes while you type |
| **`tsc`**, the TypeScript compiler | Checks all files at once |
| **`node`** | Removes the types and runs the program |

## Check all files with `tsc`

Run these commands once in your folder:

```bash
npm init -y
npm pkg set type=module
npm install -D typescript
```

Then create a file with the name `tsconfig.json`. It holds the settings of TypeScript:

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "moduleDetection": "force",
    "allowImportingTsExtensions": true
  }
}
```

You do not have to understand all of it now. The two most important ones are:

- **`strict`**: be careful and tell me about everything.
- **`noEmit`**: only check, and do not create new files.

Now you can check your whole folder:

```bash
npx tsc
```

If you see **nothing**, everything is fine. Otherwise you get a list with the file, the line and the reason.

## No installation? Use the playground

The [TypeScript Playground](https://www.typescriptlang.org/play) runs in the browser. You write TypeScript on the left, and on the right you see the JavaScript that is left when the types are gone. It is a very good way to understand what TypeScript really does.

## How to work with these notes

1. Read the example.
2. **Type it yourself.** Do not copy it. Your fingers learn too.
3. Change something and guess what will happen. Then run it.
4. Break it on purpose, and read the error message.

Step 4 is the most important one. Error messages look frightening at first, but they are the best teacher you have.

## Common mistakes

- **Wrong folder.** If `node hello.js` says "Cannot find module", your terminal is in another folder.
- **Forgetting to save** the file before you run it. VS Code shows a dot next to the file name if it is not saved.
- **Thinking that everything is fine because it runs.** `node` does not check types. Look at the red lines, or run `npx tsc`.

## Check yourself

1. What does `console.log` do?
2. You run a `.ts` file with a wrong type, and Node.js does not complain. Why?
3. How do you check all your files at once?
4. `npx tsc` shows nothing. Is that good or bad?

## Answers

1. It shows a value in the Console or in the terminal.
2. Node.js only removes the types. The checking is done by VS Code or by `tsc`.
3. With `npx tsc`.
4. Good. It means that no mistake was found.
