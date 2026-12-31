---
title: 'Project: product texts'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A shop has 200 products and bad descriptions. You build a program that writes good ones, checks them, and tries again if something is wrong.

## What you practise

A clear prompt, a system prompt, examples, tags, and checking with code.

## What it does

- It reads the products from a file.
- For each one, it writes a text of 20 to 40 words.
- **Code** checks each text. If a rule is broken, the model gets the mistake back and tries once more.
- What still fails goes onto a list for a person.

## Plan first

**What can go wrong?** Write a list before you start:

- It invents properties. ("Handmade in Italy", although nobody said so.)
- It is too long or too short.
- It uses worn-out advertising words.
- It forgets the most important fact.

Which of these can code check? Which must a person check?

## Hints

- Give the facts in tags, and say: "Use only these facts."
- For each product, name one fact that **must** appear. Your code can then look for it.
- Do not only say "wrong" when it tries again. Say exactly **what** is wrong.
- Not 200 calls at once. Take 3 at the same time.

## One solution

```ts
// texts.ts
import { ask } from "./ai.ts";

export type Product = { name: string; facts: string[]; mustMention: string };

const FORBIDDEN = ["perfect", "unique", "delicious", "amazing", "high-quality"];

const system = `You write product texts for the online shop of the café Bean & Cup.

The reader looks for 5 seconds and wants to know: what is it, and is it for me?

- 20 to 40 words, in whole sentences.
- Use only the facts in <facts>. Invent nothing: no origin, no material, no awards.
- Concrete, not advertising. Never use these words: ${FORBIDDEN.join(", ")}.

<example>
<product>Travel mug</product>
<facts>350 ml; steel; fits under every machine; 1 year guarantee</facts>
<text>A steel mug for 350 ml of coffee that fits under every machine. If you always buy your coffee on the way to work, this one goes along with you. With a one-year guarantee.</text>
</example>

Answer with the text only.`;

export function findProblems(text: string, product: Product): string[] {
  const problems: string[] = [];
  const words = text.trim().split(/\s+/).length;
  if (words < 20 || words > 40) problems.push(`The text has ${words} words. It must have 20 to 40.`);
  for (const word of FORBIDDEN) {
    if (text.toLowerCase().includes(word)) problems.push(`The word "${word}" is not allowed.`);
  }
  if (!text.toLowerCase().includes(product.mustMention.toLowerCase())) {
    problems.push(`"${product.mustMention}" must appear in the text.`);
  }
  return problems;
}

export async function writeText(product: Product): Promise<{ text: string; problems: string[]; attempts: number }> {
  const task = `<product>${product.name}</product>\n<facts>${product.facts.join("; ")}</facts>`;
  let text = await ask(task, system);
  let problems = findProblems(text, product);
  if (problems.length === 0) return { text, problems, attempts: 1 };

  text = await ask(
    `${task}\n\n<last_attempt>\n${text}\n</last_attempt>\n\nProblems with the last attempt:\n${problems.map((p) => `- ${p}`).join("\n")}\n\nWrite an improved text.`,
    system,
  );
  problems = findProblems(text, product);
  return { text, problems, attempts: 2 };
}
```

```ts
// run-texts.ts
import { writeText, type Product } from "./texts.ts";

const products: Product[] = [
  { name: "Hand grinder", facts: ["steel burrs", "for 2 cups", "folds up", "weighs 400 g"], mustMention: "400 g" },
  { name: "House beans", facts: ["dark roast", "500 g", "roasted on Mondays"], mustMention: "Mondays" },
  { name: "Milk frother", facts: ["works with a battery", "20 seconds", "dishwasher-safe"], mustMention: "20 seconds" },
];

const forReview: string[] = [];
const queue = [...products];

async function worker(): Promise<void> {
  for (let product = queue.shift(); product; product = queue.shift()) {
    const result = await writeText(product);
    console.log(`\n${product.name} (attempts: ${result.attempts})\n${result.text}`);
    if (result.problems.length > 0) forReview.push(`${product.name}: ${result.problems.join(" ")}`);
  }
}

await Promise.all([worker(), worker(), worker()]);
console.log("\nFor a person to check:", forReview);
```

A possible output:

```text

House beans (attempts: 1)
Our house beans are a dark roast for people who like their coffee strong. We roast them on Mondays, so they come to you fresh. One bag contains 500 g.

Milk frother (attempts: 1)
Warm milk becomes foam in 20 seconds. The frother works with a battery, so you need no socket, and afterwards it simply goes into the dishwasher.

Hand grinder (attempts: 2)
A hand grinder with steel burrs that grinds enough for 2 cups. It folds up and weighs only 400 g, so it fits into any travel bag. For people who want fresh coffee on the road too.

For a person to check: []
```

## Look at it again

**Three workers share one queue.** Each one takes the next product when it is finished. So there are never more than three calls at the same time. With `Promise.all` over all 200 products, you would immediately get a `429` error.

**Only one second attempt.** If the model fails twice, a third time rarely helps. Then the task or the rule is the problem. A person looks at it.

**What the code cannot see:** did it invent something? "Handmade" would pass all the checks. Read at least 20 texts yourself. In *Grading with a model*, you will learn to check this automatically too.

## Checklist

- [ ] Each text has 20 to 40 words.
- [ ] No forbidden word appears.
- [ ] If a check fails, the exact reason goes back to the model.
- [ ] Never more than three calls run at once.
- [ ] You have read some texts yourself and compared them with the facts.

## Make it better

- Read the products from a CSV file, and save the results.
- Let it write three versions and choose the best one yourself.
- Add up the tokens of all the calls and calculate the price per text.
