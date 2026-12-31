---
title: Conversations
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A model has no memory. And yet a chatbot knows what you said two minutes ago. How does that work? **Your program** remembers it, and sends everything again each time.

## Think of a doctor without a memory

Each time you come, the doctor has forgotten you completely. So you bring your file along. They read it from the first page to the last, answer your question, and write the answer into the file. Next time, you bring the thicker file.

## The file is an array

```ts
// chat.ts
import type Anthropic from "@anthropic-ai/sdk";
import { client, MODEL, textOf } from "./ai.ts";

export class Chat {
  private history: Anthropic.MessageParam[] = [];
  private system: string;

  constructor(system: string) {
    this.system = system;
  }

  async say(text: string): Promise<string> {
    const messages: Anthropic.MessageParam[] = [...this.history, { role: "user", content: text }];
    const answer = await client.messages.create({
      model: MODEL,
      max_tokens: 16000,
      system: this.system,
      messages,
    });
    this.history = [...messages, { role: "assistant", content: answer.content }];
    return textOf(answer);
  }

  get length(): number {
    return this.history.length;
  }
}
```

```ts
// try-chat.ts
import { Chat } from "./chat.ts";

const chat = new Chat("You are a friendly waiter in the café Bean & Cup. Answer in one or two sentences.");

console.log(await chat.say("Hello, I am Mina. I do not drink milk."));
console.log(await chat.say("What do you recommend to me?"));
console.log("Messages in the history:", chat.length);
```

A possible output:

```text
Welcome, Mina! No milk, I have noted that. Would you like something warm or something cold?
Then I recommend our filter coffee or an espresso, Mina. If you like it creamy, we can also make you a latte with oat milk.
Messages in the history: 4
```

It recommends something without milk, because the first sentence was sent along again.

## Two important details

**1. Save the whole `answer.content`, and not only the text.** There can be thinking blocks in it. The model needs them unchanged, to be able to go on properly. If you change old messages afterwards, newer models can answer with an error. So: **only append, never edit.**

**2. Save only after success.** In the example, `this.history` is changed at the very end. If the call fails, the history is still as it was, and the user can simply try again.

## The roles take turns

`user`, `assistant`, `user`, `assistant` … The first one is always `user`. The last one is the new question.

## The file gets thicker

With each question, you send more. What do you do when a chat gets long?

| Way | Advantage | Disadvantage |
| --- | --- | --- |
| Send everything | Nothing gets lost | Gets more and more expensive |
| Begin a new chat for a new topic | Simple, cheap, clear | The user must do it |
| Summarise, and begin a new chat with it | Goes on nearly without limits | Details get lost |

The second way is often the best. That is why chat apps have a button "New chat".

For the third way, you let the model write a summary, and begin a **new** history with it:

```ts
const summary = await oldChat.say(
  "Summarise our conversation for a colleague who takes over: facts about the guest, what was decided, what is open.",
);
const newChat = new Chat(`${system}\n\n<earlier_conversation>\n${summary}\n</earlier_conversation>`);
```

Some providers can do this for you automatically. With Claude, it is called *compaction*.

## Together with prompt caching

As the beginning of the history is always the same, the provider can remember it. Then you pay much less for it. One line is enough, and you will find it in *Costs and prompt caching*.

## Where do you save it?

In the example, the history is in memory. After a restart, it is gone. In a real app, it goes into your database: one table for the chats and one for the messages, with `role` and `content` as `jsonb`.

And think of this: conversations are **personal data**. Who may read them? When are they deleted?

## Common mistakes

- **Sending only the last question** and wondering why it has forgotten everything.
- **One history for all users.** Then Ali reads what Mina wrote. Each user needs their own.
- **Editing or deleting old messages in the middle.**
- **Trusting the history that the browser sends.** A user can change it there. Keep it on the server.

## Check yourself

1. Who remembers the conversation: the model or your program?
2. Why do you save the whole `content` and not only the text?
3. What do you do when a chat gets too long?
4. Why does the history belong on the server?

## Answers

1. Your program. It sends everything again each time.
2. There can be other blocks in it, such as thinking, which the model needs unchanged.
3. Begin a new one, perhaps with a summary of the old one.
4. In the browser, a user could change it.
