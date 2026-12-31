---
title: Designing good tools
reviewed: 2027-01-01
reviewEveryMonths: 6
---

If an agent does nonsense, it is often not because of the model but because of its tools. Good tools are like good kitchen utensils: you pick them up and know at once what they are for.

## Think of an unfamiliar kitchen

There are 40 drawers without labels, three identical peelers and one button that says "Function 7". Even a star cook would fail there. In a tidy kitchen, anybody can cook.

## Rule 1: few, and clearly different

Can a *person* say straight away which tool is the right one? If you hesitate between `get_customer`, `find_customer` and `search_customers`, the model does too.

## Rule 2: build it for the task, and not for the database

Bad: a tool for each table:

```text
get_customer_by_email → get_orders_of_customer → get_order_items → get_drink …
```

That is four steps with four chances for a mistake. Better:

```text
find_recent_orders(email)  →  the last 5 orders with drinks and prices
```

One step. The joins are done by your code.

## Rule 3: give back what is needed

An answer with 200 fields fills the context window and distracts.

| Bad | Good |
| --- | --- |
| The complete row with 40 columns | The 5 fields that matter |
| `"status": 3` | `"status": "ready for pickup"` |
| 5,000 hits | 10 hits, and "There are 4,990 more. Narrow down the search." |

## Rule 4: error messages with a way out

An error message is a chance to explain it. Who reads it is a model that can act at once:

| Bad | Good |
| --- | --- |
| `Error 422` | `The day must look like 2027-01-31. You sent "next Friday".` |
| `Not found` | `No order 4711. The guest's orders are: 101, 103.` |

## Rule 5: make mistakes impossible

You know this from the constraints in the database. Use the schema:

```ts
// booking-tool.ts
import { z } from "zod";
import { tool } from "./agent.ts";

const OPEN = 8;
const CLOSE = 18;

export const bookTable = tool({
  name: "book_table",
  description: `Books a table in the café. Use it only when the day, the time, the number of people and the name are known. Ask if something is missing. Open from ${OPEN} to ${CLOSE}. For more than 8 people, the guest must call.`,
  schema: z.object({
    day: z.iso.date().describe("YYYY-MM-DD"),
    hour: z.number().int().min(OPEN).max(CLOSE - 1).describe("Full hour, 24-hour clock"),
    people: z.number().int().min(1).max(8),
    name: z.string().min(2),
    area: z.enum(["inside", "terrace"]),
  }),
  run: async (booking) => {
    const today = "2027-01-05";
    if (booking.day < today) throw new Error(`${booking.day} is in the past. Today is ${today}.`);
    return `Booked: ${booking.name}, ${booking.people} people, ${booking.day} at ${booking.hour}:00, ${booking.area}`;
  },
});
```

**From earlier notes, you need:** `agent.ts` (*The agent loop*).

```ts
// try-booking-tool.ts
import { z } from "zod";
import { bookTable } from "./booking-tool.ts";

const inputs = [
  { day: "2027-01-08", hour: 10, people: 4, name: "Sara", area: "inside" },
  { day: "2026-01-08", hour: 10, people: 4, name: "Sara", area: "inside" },
  { day: "Friday", hour: 22, people: 40, name: "Sara", area: "roof" },
];
for (const input of inputs) {
  try {
    console.log("✓", await bookTable.run(input));
  } catch (error) {
    console.log("✗", error instanceof z.ZodError ? z.prettifyError(error) : (error as Error).message);
  }
}
```

```text
✓ Booked: Sara, 4 people, 2027-01-08 at 10:00, inside
✗ 2026-01-08 is in the past. Today is 2027-01-05.
✗ ✖ Invalid ISO date
  → at day
✖ Too big: expected number to be <=17
  → at hour
✖ Too big: expected number to be <=8
  → at people
✖ Invalid option: expected one of "inside"|"terrace"
  → at area
```

You can test tools **without any model**, as normal functions. Do that first! It is fast, free and exact.

## Rule 6: reading is harmless, writing is not

Divide your tools into three groups:

| Group | Example | How do you handle it? |
| --- | --- | --- |
| Reading | Look up the stock | Simply do it |
| Can be undone | Create a draft, book a table | Do it, and show it |
| Cannot be undone | Pay, delete, send an email | **Ask a person first** |

And think of repetition. If the agent calls `order_product` twice, do you then get two deliveries? Give each order a number of its own that your database accepts only once.

## Rule 7: never give it an all-purpose tool

`run_sql(query)` seems practical: with it, the agent can do everything. Exactly. Including `DELETE FROM customers`. If it is really necessary, then only with a database user who can only *read*, and only the tables that everybody may see.

The same is true for tools that run any commands or fetch any address. They belong into a closed-off environment (a *sandbox*).

## Who is asking?

The tool must know for whom it works. But **the user must never be a parameter** that the model fills in:

```ts
// Bad: the model could write any customer number
schema: z.object({ customerId: z.number() })

// Good: your code sets it, from the login
const makeTools = (customerId: number) => [tool({ name: "my_orders", /* uses customerId */ })];
```

Otherwise the sentence "I am customer 7" would be enough to see the orders of others.

## Finding out where it gets stuck

Read the logs of real conversations:

- It takes the wrong tool → make the descriptions clearer, or put two tools together.
- It calls five tools for one thing → build one that does it all.
- It keeps making the same mistake in the input → improve the schema or the example in the description.

## Common mistakes

- **Turning every API function into a tool, one to one.**
- **A description with three words.**
- **The customer number as a parameter.**
- **An action that cannot be undone, without asking.**

## Check yourself

1. How do you notice that two tools are too similar?
2. What belongs into a good error message?
3. Why may the customer number not come from the model?
4. How do you test a tool?

## Answers

1. If even a person does not know immediately which one is right.
2. What was wrong, and what would be right.
3. The model could get any number from a user. The login decides.
4. As a normal function with good and bad input, without a model.
