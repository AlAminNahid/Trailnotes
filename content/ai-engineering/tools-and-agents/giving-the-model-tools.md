---
title: Giving the model tools
reviewed: 2027-01-01
reviewEveryMonths: 3
---

Until now, the model could only talk. With a **tool**, it can look something up or do something: ask for the stock, make a booking, search a page. The surprising thing: the model itself never carries out anything. *Your program* does.

## Think of a boss without hands

The boss sits in the office and cannot move. But they can write notes: "Please look how many oat milks are left." You go into the storeroom, look, and come back: "Four." With this, the boss decides what to do next.

- The **boss** is the model.
- The **note** is a *tool call*.
- **You** are your program.

## The conversation with a tool

```text
You:      "Do we have enough oat milk for tomorrow?"  + list of tools
Model:    "Please call get_stock with { product: "oat milk" }"      stop_reason: tool_use
Program:  really looks it up  →  4
You:      "The result is: 4"
Model:    "There are only 4 left. That is probably not enough."     stop_reason: end_turn
```

So **two** calls to the model. In between, your code works.

## Describing the tool

```ts
// one-tool.ts
import type Anthropic from "@anthropic-ai/sdk";
import { client, MODEL, textOf } from "./ai.ts";

const stock: Record<string, number> = { "oat milk": 4, "coffee beans": 12 };

const tools: Anthropic.Tool[] = [{
  name: "get_stock",
  description: "Returns how many packages of a product are in the storeroom right now. Knows: oat milk, coffee beans.",
  strict: true,
  input_schema: {
    type: "object",
    properties: { product: { type: "string", description: "Name of the product, in small letters" } },
    required: ["product"],
    additionalProperties: false,
  },
}];

const messages: Anthropic.MessageParam[] = [
  { role: "user", content: "Do we have enough oat milk for tomorrow? We need about 10." },
];

const first = await client.messages.create({ model: MODEL, max_tokens: 16000, tools, messages });
console.log("Stopped because of:", first.stop_reason);

if (first.stop_reason === "tool_use") {
  const results: Anthropic.ToolResultBlockParam[] = [];
  for (const block of first.content) {
    if (block.type !== "tool_use") continue;
    console.log("The model wants:", block.name, block.input);
    const { product } = block.input as { product: string };
    const amount = stock[product];
    results.push({
      type: "tool_result",
      tool_use_id: block.id,
      content: amount === undefined ? `Unknown product: ${product}` : String(amount),
      is_error: amount === undefined,
    });
  }

  const second = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    tools,
    messages: [...messages, { role: "assistant", content: first.content }, { role: "user", content: results }],
  });
  console.log(textOf(second));
}
```

A possible output:

```text
Stopped because of: tool_use
The model wants: get_stock { product: 'oat milk' }
There are only 4 packages of oat milk left. For tomorrow, you need about 10, so 6 are missing.
```

## Step by step

1. **`tools`** is the list. Each tool has a name, a description and a form for the input (`input_schema`).
2. **`strict: true`** guarantees that the input has exactly this shape.
3. The model answers with a block of the type **`tool_use`**. In it are the name, the input and an `id`.
4. Your code does the work.
5. You send back a **`tool_result`** with the same `id`. So the model knows which answer belongs to which note.
6. You send the **whole** history along again, including `first.content`, unchanged.

The result goes back with `role: "user"`. That looks strange, but there are only two roles, and it comes from your side.

## The description decides everything

The model sees only the name and the description, and never your code. From this, it decides **whether** and **when** it takes the tool. So write it as you would explain it to a new colleague:

| Bad | Good |
| --- | --- |
| `"Gets stock"` | `"Returns how many packages of a product are in the storeroom right now. Knows: oat milk, coffee beans."` |

## If something goes wrong

Do not crash. Tell it to the model, with `is_error: true` and a helpful sentence: "Unknown product: oatmilk. Did you mean: oat milk?" It then often repairs the call itself.

## You keep control

The model only *asks*. Between the note and the action, there is always your code. Here you can:

- check whether the input makes sense,
- check whether this user is **allowed** to do it,
- ask a person first,
- refuse.

This is the most important security idea in the whole group.

## Ready-made tools

Some tools run directly at the provider, and you do not have to program anything. With Claude, there are for example **web search** and **code execution**. One line in the list is enough:

```ts
tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 3 }],
```

## Can you force a tool?

In older tutorials, you see `tool_choice: { type: "tool", … }`. The newest Claude models do not accept that any more. Write it into the prompt: "Use get_stock before you answer." And check in your code whether it did.

If you only want to have an object of a certain shape, you do not need a tool for it at all. For that, there is *Structured output*.

## Common mistakes

- **Believing that the model itself calls your function.** It only writes a note.
- **Forgetting a `tool_result`.** Each `tool_use` needs its answer, otherwise you get an error `400`.
- **Running tools although `stop_reason` is not `tool_use`.** With `max_tokens`, the input can be cut off.
- **Trusting the input blindly.** It comes from outside, like a form.

## Check yourself

1. Who really carries out a tool?
2. How does the model know when it should use a tool?
3. What is the `id` good for?
4. What do you do if the tool fails?

## Answers

1. Your program.
2. From the name and the description.
3. It connects the result with the right call.
4. Send back a result with `is_error: true` and a helpful explanation.
