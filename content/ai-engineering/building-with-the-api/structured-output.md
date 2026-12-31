---
title: Structured output
reviewed: 2027-01-01
reviewEveryMonths: 6
---

For a person, a nice sentence is fine. Your program needs **data**: a name, a number, a date. With structured output, the model gives you an object of exactly the shape that you want.

## Think of a form

You ask somebody on the phone: "Tell me about yourself." You get a long story. If you give them a form with fields, you get name, age and address, each in its place.

## The old way

People used to write: "Answer only in JSON!" Mostly that worked. But sometimes there was "Here is your JSON:" before it, or a comma was missing. At three o'clock in the morning, the program crashed.

Today you hand over the **shape** along with the request, and the API makes sure that it is kept to.

## Describe the shape

You know **Zod** from the Next.js group. Here you describe what you want to have:

```ts
// booking.ts
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { client, MODEL } from "./ai.ts";

const Booking = z.object({
  name: z.string().nullable().describe("Name of the guest, null if it is not mentioned"),
  people: z.number().int().nullable(),
  day: z.string().nullable().describe("As YYYY-MM-DD, null if it is unclear"),
  time: z.string().nullable().describe("As HH:MM in 24 hours"),
  wishes: z.array(z.string()).describe("Special wishes, such as a high chair or allergies"),
});
export type Booking = z.infer<typeof Booking>;

export async function readBooking(email: string, today: string): Promise<Booking> {
  const message = await client.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: "low", format: zodOutputFormat(Booking) },
    messages: [{
      role: "user",
      content: `Today is ${today}.\n\n<email>\n${email}\n</email>\n\nRead the booking from the email. Do not guess. What is not in it is null.`,
    }],
  });
  if (message.stop_reason !== "end_turn" || !message.parsed_output) {
    throw new Error(`No usable result: ${message.stop_reason}`);
  }
  return message.parsed_output;
}
```

```ts
// try-booking.ts
import { readBooking } from "./booking.ts";

const email = `Hi! Could we come next Saturday around half past seven in the evening?
We are four, and one of us is in a wheelchair. Best, Sara`;

const booking = await readBooking(email, "Monday, 2027-01-04");
console.log(booking);
```

A possible output:

```text
{
  name: 'Sara',
  people: 4,
  day: '2027-01-09',
  time: '19:30',
  wishes: [ 'One person uses a wheelchair' ]
}
```

"Half past seven in the evening" became `19:30`, and "next Saturday" became a date. For this, it had to know what day it is today.

- **`parse`** in place of `create`, and **`zodOutputFormat`** for the shape.
- **`parsed_output`** is the finished object, with the right TypeScript type.
- **`.describe(…)`** explains the field. The model reads it! It is a part of your prompt.

## Allow it to say "I don't know"

This is the most important rule here. If a field **must** be filled in, and the information is missing, the model will make something up. So give it a way out: `nullable()`, or a value such as `"unclear"`.

## For choices: `enum`

```ts
// kinds.ts
import { z } from "zod";

export const Sorted = z.object({
  reason: z.string().describe("One short sentence: why this category?"),
  category: z.enum(["booking", "complaint", "praise", "job application", "other"]),
});
```

- Always have an `"other"`. Otherwise everything strange is pressed into the wrong drawer.
- **`reason` stands before `category`.** The model writes one piece after the other. So it first thinks about the reason, and then decides. And you can see later why.

## The right shape is not the right content

Structured output guarantees that `people` is a number. It does **not** guarantee that it is the *right* one. So check with normal code:

```ts
// check-booking.ts
import type { Booking } from "./booking.ts";

export function problems(booking: Booking, today: string): string[] {
  const list: string[] = [];
  if (booking.name === null) list.push("The name is missing");
  if (booking.people === null) list.push("The number of people is missing");
  else if (booking.people < 1 || booking.people > 20) list.push("Strange number of people");
  if (booking.day === null || !/^\d{4}-\d{2}-\d{2}$/.test(booking.day)) list.push("The day is unclear");
  else if (booking.day < today) list.push("The day is in the past");
  return list;
}
```

If the list is not empty, ask the guest, or show it to a person.

## When it does not work

- **`stop_reason: "max_tokens"`**: cut off. Increase the limit.
- **`stop_reason: "schema_enforcement_failed"`**: rarely, the model does not manage to keep to the shape. Try once more. If it happens often, your shape is too complicated.
- **`stop_reason: "refusal"`**: it has refused.

In all these cases, there is no usable object. Broken JSON can also throw an error in `parse`. So check, as in the example, before you use the result.

## Keep the shape simple

Flat is better than deeply nested, and ten fields are better than fifty. If you need very many, divide it into two calls.

## Common mistakes

- **No way out for missing information.**
- **Trusting the content because the shape is right.**
- **Asking for "a confidence from 0 to 100".** The number looks exact, but it is a guess. Better: a field `unclear: string[]` in which it names what is not certain.
- **Not reading `describe` as a part of the prompt.** "date" is not enough. In which form?

## Check yourself

1. What does structured output guarantee, and what does it not?
2. Why do you make fields `nullable`?
3. Why does `reason` stand before `category`?
4. Why must you send today's date along?

## Answers

1. It guarantees the shape. It does not guarantee that the content is right.
2. So that the model does not have to invent anything if the information is missing.
3. It writes the reason first, and the decision builds on it.
4. Otherwise it cannot know which day "next Saturday" is.
