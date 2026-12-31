---
title: 'MCP: tools for every AI app'
reviewed: 2027-01-01
reviewEveryMonths: 3
---

You have built a tool for your agent. A colleague wants to use it in Claude Desktop, and another one in their editor. Do you have to build it three times? No. With **MCP**, you build it once, and every AI app can use it.

## Think of USB

In the past, each device had its own plug: one for the mouse, one for the printer, one for the camera. Then came USB, and one plug fits everywhere. **MCP** (Model Context Protocol) is the USB plug between AI apps and tools.

## The parts

- **MCP server:** offers tools. You write this. It can be a small program on your computer or a service on the internet.
- **MCP client:** the AI app that uses them, such as Claude, ChatGPT, VS Code, or your own agent.

Besides tools, a server can also offer *resources* (texts to read) and *prompts* (ready-made templates). Tools are by far the most important.

## Build a server

```bash
npm install @modelcontextprotocol/server @modelcontextprotocol/client
```

```ts
// cafe-server.ts
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

const menu = [
  { name: "Espresso", cents: 200, vegan: true },
  { name: "Latte", cents: 350, vegan: false },
  { name: "Green tea", cents: 280, vegan: true },
];

serveStdio(() => {
  const server = new McpServer({ name: "bean-and-cup", version: "1.0.0" });

  server.registerTool(
    "search_menu",
    {
      description: "Searches the drinks menu of the café Bean & Cup. Returns names and prices in euro cents.",
      inputSchema: z.object({
        maxCents: z.number().int().positive().optional().describe("Highest price in cents"),
        veganOnly: z.boolean().default(false),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ maxCents, veganOnly }) => {
      const hits = menu.filter((drink) => (!veganOnly || drink.vegan) && (maxCents === undefined || drink.cents <= maxCents));
      return { content: [{ type: "text", text: JSON.stringify(hits) }] };
    },
  );

  return server;
});

console.error("The café server is running");
```

It looks nearly like your tools from before: name, description, schema, function.

**One trap:** the server talks to the app over the normal output (`stdout`). A single `console.log` in it destroys the conversation. So write messages with **`console.error`**.

## Try it out

Without an AI app, there is a test page in the browser:

```bash
npx @modelcontextprotocol/inspector node cafe-server.ts
```

Or a small program that plays the client:

```ts
// try-server.ts
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "test", version: "1.0.0" });
await client.connect(new StdioClientTransport({ command: "node", args: ["cafe-server.ts"], stderr: "ignore" }));

const { tools } = await client.listTools();
console.log(tools.map((tool) => tool.name));

const good = await client.callTool({ name: "search_menu", arguments: { veganOnly: true, maxCents: 250 } });
console.log(good.content);

const bad = await client.callTool({ name: "search_menu", arguments: { maxCents: "cheap" } });
console.log("Error:", bad.isError);
await client.close();
```

```text
[ 'search_menu' ]
[
  {
    type: 'text',
    text: '[{"name":"Espresso","cents":200,"vegan":true}]'
  }
]
Error: true
```

The client starts the server by itself. The wrong input was refused before your function was even called.

## Use it in an AI app

Most apps have a settings file or a page for it. The entry nearly always looks similar:

```json
{
  "mcpServers": {
    "bean-and-cup": {
      "command": "node",
      "args": ["/path/to/cafe-server.ts"]
    }
  }
}
```

Now you can ask in the chat: "Which vegan drinks does Bean & Cup have for less than 3 euros?", and the app uses your server.

## Use it in your own agent

The package from Anthropic turns the tools of a server into tools for the tool runner:

```ts
// mcp-agent.ts
import { mcpTools, type MCPClientLike } from "@anthropic-ai/sdk/helpers/beta/mcp";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { client, MODEL } from "./ai.ts";

const cafe = new Client({ name: "my-agent", version: "1.0.0" });
await cafe.connect(new StdioClientTransport({ command: "node", args: ["cafe-server.ts"], stderr: "ignore" }));

const { tools } = await cafe.listTools();
const answer = await client.beta.messages.toolRunner({
  model: MODEL,
  max_tokens: 16000,
  max_iterations: 5,
  tools: mcpTools(tools, cafe as MCPClientLike),
  messages: [{ role: "user", content: "Which vegan drink is the cheapest?" }],
});
console.log(answer.content.find((block) => block.type === "text")?.text);
await cafe.close();
```

A possible output:

```text
The espresso is the cheapest vegan drink. It costs 2.00 euros.
```

## On your computer or on the internet?

| | Local (`stdio`) | On the internet (HTTP) |
| --- | --- | --- |
| Who starts it? | The app, on your computer | It runs on a server |
| For whom? | For you | For many people |
| Login | Not needed | **Needed**, usually with OAuth |

Begin locally. For HTTP, the documentation of the package has a chapter of its own.

## When do you *not* need MCP?

If a tool is used only in **your own** app, write it directly, as in *The agent loop*. MCP is worth it if several apps should use it, or if you want to use the ready-made servers of others, for GitHub, databases or calendars.

## Security: a server is a stranger's program

An MCP server that you install runs **with your rights** on your computer. And its descriptions land directly in the context of your model.

- Install only servers that you trust. Look at who is behind them.
- Give as few rights as possible: a key that can only *read*.
- What a server returns can contain an attack. See *Prompt injection*.
- Do not connect twenty servers "just in case". Each description costs tokens and distracts.

## Old and new tutorials

In July 2026, version 2 of the package came out. In older examples, you see `@modelcontextprotocol/sdk` and `new StdioServerTransport()`. This still works, but for new projects, take `@modelcontextprotocol/server` as above.

## Common mistakes

- **`console.log` in the server.**
- **Building an MCP server for a tool that only your app needs.**
- **Installing unknown servers.**
- **A server on the internet without a login.**

## Check yourself

1. What is MCP compared with in this note, and why?
2. What is the difference between a server and a client?
3. Why may you not use `console.log` in a local server?
4. When do you not need MCP?

## Answers

1. With USB: one plug that fits every AI app.
2. The server offers tools. The client, that is, the AI app, uses them.
3. The normal output is the channel to the app. Other texts disturb it.
4. If the tool is used only in your own app.
