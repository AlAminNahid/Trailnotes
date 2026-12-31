---
title: Your first call
reviewed: 2027-01-01
reviewEveryMonths: 3
---

Now you talk to a model from your own program. It takes ten minutes and costs less than a cent.

## Think of a letter

You write a letter (the request), put it into an envelope with your sender's address (the key), and send it off. After a few seconds, the answer comes. Nothing more happens.

## Set up the project

You need Node.js 24 or newer.

```bash
mkdir ai-course && cd ai-course
npm init -y
npm pkg set type=module
npm install @anthropic-ai/sdk zod
npm install -D typescript @types/node@24
```

`@anthropic-ai/sdk` is the official package for Claude. You will need `zod` later. And `tsconfig.json`:

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "target": "esnext",
    "types": ["node"],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true
  }
}
```

## Your access

You need an account in the [Claude Console](https://platform.claude.com) and a little credit. It is separate from the chat on claude.ai. Set a **spending limit** there right away. Then nothing can get expensive by mistake.

**Way 1: sign in with the browser.** Anthropic has a small program for the terminal, `ant`. After installing it (Mac and Linux), you sign in once:

```bash
curl -fsSL https://platform.claude.com/install/ant.sh | sh
ant auth login
```

The package in your project then finds your login by itself. There is no key that you could lose.

**Way 2: an API key.** You create one in the Console and put it into a file called `.env`:

```text
ANTHROPIC_API_KEY=sk-ant-...
```

Write `.env` into `.gitignore` **before** you do anything else. You start your programs with `node --env-file=.env hello.ts`. You also need this way later, on a server.

**A key is like a credit card.** Whoever has it can spend your money. It never goes into the browser, into Git or into a chat.

## The first program

```ts
// hello.ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const message = await client.messages.create({
  model: "claude-opus-5-6",
  max_tokens: 16000,
  messages: [{ role: "user", content: "Name three coffee drinks. Only the names." }],
});

console.log(message.content);
console.log(message.stop_reason, message.usage.input_tokens, message.usage.output_tokens);
```

```bash
node hello.ts
```

The output looks something like this. Yours will be different:

```text
[
  {
    type: 'text',
    text: 'Espresso, latte, cappuccino',
    citations: null
  }
]
end_turn 33 18
```

## Line by line

- **`new Anthropic()`** finds your login or your key by itself.
- **`model`**: which model?
- **`max_tokens`**: at most this much. An emergency brake, and not a wish.
- **`messages`**: the conversation so far. `role: "user"` is you, and `role: "assistant"` is the model.

## The answer is a list

`message.content` is not a text but a **list of blocks**. There can be different kinds: `text`, `thinking`, later also `tool_use`. So never take simply the first one. Look for the right kind.

**`stop_reason`** says why it ended:

| Value | Meaning |
| --- | --- |
| `end_turn` | Finished normally |
| `max_tokens` | Cut off! The limit was reached |
| `tool_use` | It wants to use a tool (comes later) |
| `refusal` | It has refused for safety reasons |

## A small helper for the whole course

You will need the same few lines everywhere. So put them into their own file:

```ts
// ai.ts
import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-opus-5-6";
export const client = new Anthropic();

export function textOf(message: Anthropic.Message): string {
  return message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
}

export async function ask(prompt: string, system?: string): Promise<string> {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system,
    messages: [{ role: "user", content: prompt }],
  });
  if (message.stop_reason !== "end_turn") {
    throw new Error(`The answer is not complete: ${message.stop_reason}`);
  }
  return textOf(message);
}
```

- **`textOf`** collects only the text blocks.
- **`ask`** is for simple questions. It checks whether the answer is complete.

And this is how you use it:

```ts
// joke.ts
import { ask } from "./ai.ts";

console.log(await ask("Tell me a short joke about coffee."));
```

```text
Why did the coffee file a police report? It got mugged.
```

All the following notes use `ai.ts`.

## If it does not work

| Error | Reason |
| --- | --- |
| `401 authentication_error` | No login, or the key is wrong |
| `400 … credit balance is too low` | No credit in the Console |
| `404 not_found_error` | The name of the model is misspelled |
| `429 rate_limit_error` | Too many requests. Wait a little |

## Common mistakes

- **The key in the code**, and then uploaded to GitHub. Programs look for such keys day and night. If it happens to you: delete the key in the Console immediately.
- **`message.content[0].text`.** The first block can be something else.
- **Ignoring `stop_reason`.**
- **No spending limit.**

## Check yourself

1. Why does an API key not belong into the browser?
2. What does `stop_reason: "max_tokens"` mean?
3. Why is `content` a list?
4. What does `role: "user"` mean?

## Answers

1. Everybody could read it there and spend your money.
2. The answer was cut off because the limit was reached.
3. There can be several blocks of different kinds, for example thinking and text.
4. This message comes from the user, and not from the model.
