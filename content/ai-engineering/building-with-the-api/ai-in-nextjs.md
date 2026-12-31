---
title: An AI feature in Next.js
reviewed: 2027-01-01
reviewEveryMonths: 3
---

Now you put everything together: a small chat window in a website. The answer appears word by word, and the key stays on the server.

## Think of a restaurant again

The guest (the browser) never goes into the kitchen. They talk to the waiter (your server). Only the waiter has the key to the storeroom.

```text
Browser  ──question──▶  Your server  ──with the key──▶  Claude
         ◀──pieces────               ◀────pieces──────
```

## The server: one route

```ts
// app/api/chat/route.ts
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

const client = new Anthropic();

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(20),
});

const system = `You answer questions from guests of the café Bean & Cup.
Open every day from 8 to 18. Dogs are welcome.
Answer kindly, in at most three sentences, and only about the café.
If you do not know something, say so and give our number: 555-0100.`;

export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success || body.data.messages[0].role !== "user" || body.data.messages.at(-1)?.role !== "user") {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const stream = client.messages.stream({
    model: "claude-opus-5-6",
    max_tokens: 16000,
    output_config: { effort: "low" },
    system,
    messages: body.data.messages,
  });

  const encoder = new TextEncoder();
  const pieces = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (error) {
        console.error("Chat failed:", error);
        controller.error(error);
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(pieces, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
```

Go through it slowly:

1. **Check first.** At most 20 messages with at most 2,000 characters. Otherwise somebody sends a whole book at your expense.
2. **`system` is on the server.** If the browser sent it, anybody could change your rules.
3. **`ReadableStream`** passes each piece on at once.
4. **`cancel`**: if the user closes the page, the model stops writing too.

## The browser: a small chat

```tsx
// app/chat/Chat.tsx
"use client";

import { useState, type SubmitEvent } from "react";

type Message = { role: "user" | "assistant"; content: string };

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<"idle" | "waiting" | "error">("idle");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const question = String(new FormData(form).get("question")).trim();
    if (question === "" || status === "waiting") return;

    const history: Message[] = [...messages, { role: "user", content: question }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setStatus("waiting");
    form.reset();

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!response.ok || !response.body) throw new Error(`Status ${response.status}`);

      let answer = "";
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        answer += part.value;
        setMessages([...history, { role: "assistant", content: answer }]);
      }
      if (answer === "") throw new Error("Empty answer");
      setStatus("idle");
    } catch {
      setMessages(messages);
      setStatus("error");
    }
  }

  return (
    <section className="mx-auto flex max-w-lg flex-col gap-4 p-6">
      <ul className="flex flex-col gap-3" aria-live="polite" aria-busy={status === "waiting"}>
        {messages.map((message, index) => (
          <li
            key={index}
            className={message.role === "user" ? "self-end rounded-xl bg-amber-800 px-4 py-2 text-white" : "self-start rounded-xl bg-gray-100 px-4 py-2 text-gray-900"}
          >
            {message.content || "Thinking …"}
          </li>
        ))}
      </ul>
      {status === "error" && <p role="alert" className="text-red-700">That did not work. Please try again.</p>}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor="question" className="sr-only">Your question</label>
        <input id="question" name="question" maxLength={2000} required placeholder="Ask about our café" className="flex-1 rounded-lg border border-gray-400 px-3 py-2" />
        <button type="submit" disabled={status === "waiting"} className="rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white disabled:opacity-50">Send</button>
      </form>
      <p className="text-sm text-gray-600">An AI is answering here. It can make mistakes.</p>
    </section>
  );
}
```

```tsx
// app/chat/page.tsx
import { Chat } from "./Chat";

export default function ChatPage() {
  return (
    <main>
      <h1 className="p-6 text-2xl font-bold">Ask Bean &amp; Cup</h1>
      <Chat />
    </main>
  );
}
```

- **An empty message** is shown as "Thinking …" until the first piece comes.
- **`answer += part.value`**: each piece is appended, and React shows the longer text.
- **In case of an error**, the old state comes back. No half answer stays there.
- **The last line is honest.** People should know that they are not talking to a person. In the EU, this is required by law for chatbots.

The text is shown as plain text. React makes it safe by itself. **Never** put an AI answer into `dangerouslySetInnerHTML`: it could contain a script.

## The key

`ANTHROPIC_API_KEY` is in `.env.local`, and with your hosting service among the environment variables. **Never** with `NEXT_PUBLIC_` in front. Then it would be in the browser.

## What is still missing for real life?

This example is for learning. Before strangers use it, you need:

- **A limit per visitor.** At the moment, anybody can ask 10,000 questions at your expense.
- **The history on the server,** if it matters. Here it comes from the browser, and a user could invent answers of the "assistant". For opening hours, this does no harm.
- **Knowledge.** The café facts are in the prompt. With a whole handbook, you need *RAG*. That is the next group.

## Is there a package for this?

Yes, for example the **AI SDK** from Vercel. It has a ready-made hook for chats and works with many providers. With what you have built here, you understand what it does.

## Common mistakes

- **Calling Claude from a Client Component.** The key is then public.
- **No limit for the length and number of messages.**
- **AI text as HTML.**
- **No reaction for the first two seconds.** The user clicks three times.

## Check yourself

1. Why does the request go through your own server?
2. What happens if the user closes the page?
3. Why does the route check the messages with Zod?
4. Why is an AI answer never shown as HTML?

## Answers

1. The key must not get into the browser, and the rules are safe there.
2. `cancel` is called, and the model stops writing.
3. Anybody can send anything to it. Without a check, it would become expensive or break.
4. It could contain a script that then runs for the user.
