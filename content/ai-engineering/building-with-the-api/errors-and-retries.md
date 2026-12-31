---
title: Errors, limits and retries
reviewed: 2027-01-01
reviewEveryMonths: 6
---

The model is on the internet, on somebody else's computer. Sometimes it is overloaded, sometimes your connection is gone, and sometimes you ask too often. A good app survives that.

## Think of a telephone hotline

"All our lines are busy." What do you do? Do you call again every second? Then the line gets even more crowded. You wait a minute, then five. And if it says "This number does not exist", calling again does not help at all.

## Which errors are there?

| Code | Meaning | Try again? |
| --- | --- | --- |
| `400` | Your request is wrong | No. Repair the code |
| `401` | The key is wrong | No |
| `404` | This model does not exist | No |
| `429` | Too many requests | **Yes**, after a pause |
| `500`, `529` | A problem at the provider, or overloaded | **Yes**, after a pause |
| No connection | Network | **Yes** |

The question is always: *Could it work next time?*

## The package already does it

You do not have to write a loop. The official package tries again by itself, twice, with growing pauses. You can set how often:

```ts
const client = new Anthropic({ maxRetries: 4, timeout: 60_000 });
```

`timeout` is in milliseconds. By default, it waits up to 10 minutes. For a chat, that is much too long.

## If it fails anyway

```ts
// safe-ask.ts
import Anthropic from "@anthropic-ai/sdk";
import { client, MODEL, textOf } from "./ai.ts";

export type Result = { ok: true; text: string } | { ok: false; message: string };

export async function safeAsk(question: string): Promise<Result> {
  try {
    const answer = await client.messages.create(
      { model: MODEL, max_tokens: 16000, messages: [{ role: "user", content: question }] },
      { maxRetries: 1, timeout: 60_000 },
    );
    switch (answer.stop_reason) {
      case "end_turn":
        return { ok: true, text: textOf(answer) };
      case "refusal":
        return { ok: false, message: "I cannot help with this question." };
      default:
        console.error("Unexpected end:", answer.stop_reason);
        return { ok: false, message: "The answer was not complete. Please try again." };
    }
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return { ok: false, message: "A lot is going on right now. Please try again in a minute." };
    }
    if (error instanceof Anthropic.APIConnectionError) {
      return { ok: false, message: "No connection. Please try again." };
    }
    if (error instanceof Anthropic.APIError) {
      console.error("API error:", error.status, error.requestID);
      return { ok: false, message: "Something went wrong. We are looking into it." };
    }
    throw error;
  }
}
```

```ts
// try-errors.ts
import { safeAsk } from "./safe-ask.ts";

console.log(await safeAsk("What is a flat white?"));
console.log(await safeAsk("This one is overloaded once"));
console.log(await safeAsk("This one is always limited"));
console.log(await safeAsk("This one is refused"));
```

With a test server that makes these errors on purpose, it looks like this:

```text
{
  ok: true,
  text: 'A flat white is a double espresso with a little finely foamed milk.'
}
{ ok: true, text: 'It worked at the second attempt.' }
{
  ok: false,
  message: 'A lot is going on right now. Please try again in a minute.'
}
{ ok: false, message: 'I cannot help with this question.' }
```

The second request failed once, and the package tried again without you noticing.

- From **special to general**: first `RateLimitError`, at the end `APIError`.
- **The user** gets a friendly sentence without technical details.
- **Your log** gets the number and the `requestID`. The support of the provider can find the request with it.
- **Everything else is thrown on.** That is a bug in your own code.

## `refusal`: this is not an error

Sometimes the model refuses for safety reasons. The call was successful (code `200`), but `stop_reason` is `"refusal"`. If you do not check it, you show an empty answer.

It can also hit a harmless question by mistake. With Claude, you can set up in advance that a different model then tries it. The setting is called `fallbacks`. Look it up in the documentation when you go live.

## Limits: how much may you?

Your provider limits how many requests and tokens per minute you may send. New accounts have low limits, and they grow with time. If you have a lot to do:

- **Not everything at once.** You know the pattern with three workers and a queue from the project *Product texts*.
- **At night in a batch**, at half the price. This comes in the next note.

You also need a limit **for your users**. Otherwise one single person can use up your whole budget in one night. In *Limits, sessions and locks* in the Databases roadmap, there is finished code for this.

## A plan B

What does your app do if the AI is not available for an hour? Good answers:

- The booking form still works by hand.
- The emails wait in the queue and are sorted later.
- The page says honestly: "The assistant is having a break."

If your **whole** product stands still, think again about the design.

## Common mistakes

- **Trying again at once and without an end.** You make the overload worse.
- **Your own retry loop around the package.** 3 × 3 = 9 attempts.
- **Repeating a `400`.** It will fail for ever.
- **Showing the original error to the user.**

## Check yourself

1. Which errors are worth a second attempt?
2. Who repeats failed requests in our example?
3. What is `refusal`?
4. Why do your users also need a limit?

## Answers

1. `429`, `500`, `529` and connection problems.
2. The official package, by itself.
3. The model has refused. The call itself was successful, so you must check `stop_reason`.
4. Otherwise one person can use up the whole budget.
