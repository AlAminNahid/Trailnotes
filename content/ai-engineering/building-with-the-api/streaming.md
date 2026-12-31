---
title: Streaming
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A long answer takes 20 seconds. Without streaming, the user looks at an empty page for that long. With streaming, they begin to read after one second.

## Think of the soup

In one restaurant, you get everything at once, after 40 minutes. In the other one, the soup comes after five. The whole meal takes equally long. But in which one do you wait more happily?

## Piece by piece

You know that a model writes one piece after the other. With streaming, you get each one at once:

```ts
// stream.ts
import { client, MODEL } from "./ai.ts";

const stream = client.messages.stream({
  model: MODEL,
  max_tokens: 64000,
  messages: [{ role: "user", content: "Explain in five sentences how espresso is made." }],
});

stream.on("text", (piece) => process.stdout.write(piece));

const message = await stream.finalMessage();
console.log("\n---");
console.log(message.stop_reason, message.usage.output_tokens, "tokens");
```

A possible output, which appears bit by bit:

```text
First the beans are ground very finely. The powder goes into a small metal filter and is pressed firmly. Then hot water is pushed through it with high pressure. After about 25 seconds, the cup is full. The brown foam on top is called crema.
---
end_turn 71 tokens
```

- **`stream`** in place of `create`. Everything else is the same.
- **`on("text", …)`** is called for each piece.
- **`finalMessage()`** waits for the end and gives you the complete message, with `stop_reason` and `usage`, as always.

`process.stdout.write` writes without a new line. `console.log` would begin a new line after each piece.

## When do you stream?

| Situation | Stream? |
| --- | --- |
| A person is waiting and reading | **Yes** |
| A long answer, or a big `max_tokens` | **Yes**, otherwise the connection can break off |
| Your program needs the finished result (such as JSON) | Not necessary |
| Many tasks at night | No |

For a chat, the most important number is not the total time but the **time to the first word**.

## A pause at the beginning

If the model thinks first, nothing comes for a while. That is normal. Show the user that something is happening: "Thinking …" An empty page looks like an error.

## Stopping

The user has read enough and clicks "Stop". Then really stop it:

```ts
// stop.ts
import { client, MODEL } from "./ai.ts";

const stream = client.messages.stream({
  model: MODEL,
  max_tokens: 64000,
  messages: [{ role: "user", content: "Write a long story about a lonely coffee bean." }],
});

let text = "";
try {
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      text += event.delta.text;
      if (text.length > 60) stream.abort();
    }
  }
} catch (error) {
  if (!stream.aborted) throw error;
}
console.log(text.length > 60 ? "Stopped early" : "Finished");
```

```text
Stopped early
```

You pay for what was written until then, and not for the rest. If you only hide the text but let the model go on, you pay for everything.

Here you also see the second way: with `for await`, you get **all** events, not only text. You need this when you want to show tools or thinking as well.

## What can go wrong

An error can come **in the middle**: the connection breaks off, and half an answer is already on the screen. Plan for it:

- Show clearly that the answer is not complete.
- Offer a button "Try again".
- Do not save half an answer as a finished one.

And check `stop_reason` at the end, here too. With `max_tokens`, it was cut off.

## Do not check too late

With streaming, the user sees each word **before** you can check it. If your app must filter something, that is difficult. For sensitive tasks, it is better to wait, check, and only then show it.

## Common mistakes

- **`console.log` for each piece.** Each word on its own line.
- **Only hiding the answer when somebody clicks "Stop".**
- **Reading JSON out of a half-finished stream.** Wait for the end.
- **Forgetting that a proxy or server can hold back the pieces.** Then everything still comes at once.

## Check yourself

1. Does streaming make the whole answer faster?
2. What does `finalMessage()` give you?
3. When do you not need streaming?
4. What must you do when the user clicks "Stop"?

## Answers

1. No, but the user can begin to read much earlier.
2. The complete message, as with `create`.
3. If no person is waiting, or if your program needs the finished result.
4. Really stop the stream with `abort()`. Otherwise you pay for the rest.
