---
title: The agent loop
reviewed: 2027-01-01
reviewEveryMonths: 6
---

One tool call is often not enough. "Order whatever is running low" needs several steps: look, compare, order, check. If the model decides itself about the next step until the job is done, this is an **agent**.

## Think of a craftsman

You say: "The tap is dripping." You do not tell them each movement. They look at it, fetch a tool, try something, look again, and stop when it is dry. An agent works in exactly this way: **look, act, look again.**

## An agent is a loop

There is surprisingly little magic behind the big word:

```text
as long as the model wants a tool:
    carry out the tool
    give it the result
```

That is all. You have already done one round of it. Now we turn it into a loop:

```ts
// agent.ts
import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { client, MODEL, textOf } from "./ai.ts";

export type Tool = {
  name: string;
  description: string;
  schema: z.ZodObject;
  run: (input: Record<string, unknown>) => Promise<string>;
};

export function tool<S extends z.ZodObject>(definition: {
  name: string;
  description: string;
  schema: S;
  run: (input: z.infer<S>) => Promise<string>;
}): Tool {
  return { ...definition, run: async (input) => definition.run(definition.schema.parse(input)) };
}

async function runTool(tools: Tool[], call: Anthropic.ToolUseBlock): Promise<Anthropic.ToolResultBlockParam> {
  try {
    const found = tools.find((candidate) => candidate.name === call.name);
    if (!found) throw new Error(`There is no tool called ${call.name}`);
    const result = await found.run(call.input as Record<string, unknown>);
    console.log(`  ${call.name}(${JSON.stringify(call.input)}) → ${result}`);
    return { type: "tool_result", tool_use_id: call.id, content: result };
  } catch (error) {
    const message = error instanceof z.ZodError ? z.prettifyError(error) : (error as Error).message;
    console.log(`  ${call.name}(${JSON.stringify(call.input)}) ✗ ${message}`);
    return { type: "tool_result", tool_use_id: call.id, content: message, is_error: true };
  }
}

export async function runAgent(options: {
  system: string;
  task: string;
  tools: Tool[];
  maxSteps?: number;
}): Promise<string> {
  const { system, task, tools, maxSteps = 10 } = options;
  const definitions = tools.map((t): Anthropic.Tool => ({
    name: t.name,
    description: t.description,
    input_schema: z.toJSONSchema(t.schema) as Anthropic.Tool.InputSchema,
  }));
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: task }];

  for (let step = 1; step <= maxSteps; step++) {
    const answer = await client.messages.create({
      model: MODEL,
      max_tokens: 16000,
      cache_control: { type: "ephemeral" },
      system,
      tools: definitions,
      messages,
    });
    if (answer.stop_reason === "end_turn") return textOf(answer);
    if (answer.stop_reason !== "tool_use") throw new Error(`Stopped early: ${answer.stop_reason}`);

    const calls = answer.content.filter((block) => block.type === "tool_use");
    messages.push({ role: "assistant", content: answer.content });
    messages.push({ role: "user", content: await Promise.all(calls.map((call) => runTool(tools, call))) });
  }
  throw new Error(`Not finished after ${maxSteps} steps`);
}
```

And an agent that uses it:

```ts
// storeroom.ts
import { z } from "zod";
import { runAgent, tool } from "./agent.ts";

const stock = new Map([["oat milk", 4], ["coffee beans", 12], ["sugar", 1]]);
const orders: { product: string; amount: number }[] = [];

const listStock = tool({
  name: "list_stock",
  description: "Lists all the products in the storeroom with their number of packages. Below 5 is too few.",
  schema: z.object({}),
  run: async () => JSON.stringify(Object.fromEntries(stock)),
});

const orderProduct = tool({
  name: "order_product",
  description: "Orders packages of a product from the supplier. It arrives tomorrow. At most 20 packages per order.",
  schema: z.object({
    product: z.string().describe("Exactly as in list_stock"),
    amount: z.number().int().min(1).max(20),
  }),
  run: async ({ product, amount }) => {
    if (!stock.has(product)) throw new Error(`Unknown product. Known: ${[...stock.keys()].join(", ")}`);
    orders.push({ product, amount });
    return `Ordered: ${amount} × ${product}`;
  },
});

const answer = await runAgent({
  system: "You look after the storeroom of the café Bean & Cup. Each product should have at least 10 packages.",
  task: "Please check the storeroom, and order what is running low.",
  tools: [listStock, orderProduct],
});
console.log(answer);
console.log(orders);
```

A possible output:

```text
  list_stock({}) → {"oat milk":4,"coffee beans":12,"sugar":1}
  order_product({"product":"sugar","amount":50}) ✗ ✖ Too big: expected number to be <=20
  → at amount
  order_product({"product":"oat milk","amount":6}) → Ordered: 6 × oat milk
  order_product({"product":"sugar","amount":9}) → Ordered: 9 × sugar
Oat milk and sugar were running low. I have ordered 6 packages of oat milk and 9 of sugar. Both will arrive tomorrow. There are enough coffee beans.
[ { product: 'oat milk', amount: 6 }, { product: 'sugar', amount: 9 } ]
```

Look at the lines in the middle! It looked first, then made two orders **at the same time**, and got one of them wrong ("50" is more than allowed). It read the error message and corrected itself.

## What is important in the loop

1. **`maxSteps`.** Without an end, an agent can turn in a circle for ever and spend your money.
2. **Several calls at once.** The model can ask for several tools in one answer. All the results go back in **one** message.
3. **Errors go back to the model.** They do not end the program.
4. **Zod checks the input,** before your function runs.
5. **Only append.** The history is never changed.
6. **`cache_control`.** The history gets longer with each step. With caching, this stays affordable.

## The ready-made version

Now that you know what happens inside, you do not have to write the loop yourself. It is in the official package and is called **tool runner**:

```ts
// runner.ts
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { client, MODEL } from "./ai.ts";

const getStock = betaZodTool({
  name: "get_stock",
  description: "Returns how many packages of a product are in the storeroom.",
  inputSchema: z.object({ product: z.string() }),
  run: async ({ product }) => (product === "sugar" ? "1" : "12"),
});

const answer = await client.beta.messages.toolRunner({
  model: MODEL,
  max_tokens: 16000,
  max_iterations: 10,
  tools: [getStock],
  messages: [{ role: "user", content: "How much sugar is left?" }],
});
console.log(answer.stop_reason, answer.content.find((block) => block.type === "text")?.text);
```

```text
end_turn There is only 1 package of sugar left.
```

When do you still write it yourself? If you want to ask a person before an action, or if you want to log each step exactly.

There are also complete solutions, such as the **Claude Agent SDK**, which can read files and run commands, or **Managed Agents**, with which the loop runs at Anthropic. Other providers have similar things.

## Common mistakes

- **No limit for the number of steps.**
- **Sending the results in several messages.** They belong together into one.
- **Letting the program crash when a tool fails.**
- **Showing nothing to the user for a minute.** Show the steps: "I am checking the storeroom …"

## Check yourself

1. What is an agent, in simple words?
2. When does the loop end?
3. What happens with an error in a tool?
4. Why do you need `maxSteps`?

## Answers

1. A model that uses tools in a loop and decides about the next step itself.
2. When the model does not want a tool any more, or when the limit is reached.
3. It goes back to the model as a result, and the model can correct itself.
4. So that it does not go on for ever and cost money.
