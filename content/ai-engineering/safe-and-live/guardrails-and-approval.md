---
title: Guardrails and approval
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Guardrails do not prevent you from driving. They prevent you from falling down the slope. Here you build the places at which your app checks, stops or asks a person.

## Think of a mountain road

On the straight, there is no barrier. In the dangerous bend, there is one. At the very dangerous place, there is a traffic light. Nobody puts a traffic light every ten metres. Then nobody would arrive.

## Four places to check

```text
Question  →  [1 input]  →  model  →  [2 action]  →  tool
                             │
                             ▼
                       [3 output]  →  user        [4 afterwards: sample checks]
```

### 1. The input

- **Length and number:** at most 2,000 characters, at most 20 questions an hour.
- **On topic?** A small, cheap model can sort that.
- **An emergency?** If somebody writes that they are in danger, do not let a bot answer. Show a telephone number and get a person.

### 2. The action

Here is the most important barrier. It belongs into the **code** of the tool:

```ts
// approval.ts
export type Decision = "allow" | "ask" | "deny";
export type Action = { name: string; amountCents: number; reversible: boolean };

export function decide(action: Action): Decision {
  if (action.amountCents > 50_000) return "deny";
  if (!action.reversible) return "ask";
  return action.amountCents > 1_000 ? "ask" : "allow";
}

const actions: Action[] = [
  { name: "Give a free coffee", amountCents: 350, reversible: true },
  { name: "Refund an order", amountCents: 2_400, reversible: true },
  { name: "Send a letter to all guests", amountCents: 0, reversible: false },
  { name: "Buy a machine", amountCents: 900_000, reversible: true },
];
for (const action of actions) console.log(decide(action).padEnd(6), action.name);
```

```text
allow  Give a free coffee
ask    Refund an order
ask    Send a letter to all guests
deny   Buy a machine
```

This is boring, normal code. **And that is exactly its strength.** You can test it, everybody can read it, and nobody can talk it out of something.

### 3. The output

- Is something in it that must not go out? (Foreign addresses, keys, data of others)
- For numbers and promises: do they come from a tool, or has the model made them up?
- For especially sensitive topics (medicine, law, money), a fixed sentence with a reference to a professional.

### 4. Afterwards

Every week, somebody reads 20 random conversations. No automatic check finds what you did not think of.

## Asking a person properly

"A person decides" is worth nothing if that person clicks "Yes" a hundred times a day without looking. This always happens if you ask too often. So:

1. **Ask rarely.** Only where it matters.
2. **Show exactly what will happen.** Not "Send an email?", but the recipient, the subject and the full text.
3. **Show why.** "Because the guest is asking for 24 euros back. That is above your limit."
4. **"No" must be just as easy as "Yes",** with a field for the reason. The agent can then make a better suggestion.
5. **What happens if nobody answers?** Then *nothing* happens. Silence is not a yes.

## If something changes in between

The person approves a refund of 24 euros. Two minutes later, the agent carries it out. Is it still the same? Save **exactly** what was approved, and carry out exactly that. If the agent changes anything about it, it must ask again:

```ts
// approve-exactly.ts
import { createHash, randomUUID } from "node:crypto";

const approved = new Map<string, string>();
const fingerprint = (action: object) => createHash("sha256").update(JSON.stringify(action)).digest("hex");

export function approve(action: object): string {
  const ticket = randomUUID();
  approved.set(ticket, fingerprint(action));
  return ticket;
}

export function carryOut(ticket: string, action: object): string {
  if (approved.get(ticket) !== fingerprint(action)) return "Refused: this was not approved";
  approved.delete(ticket);
  return "Done";
}

const refund = { order: 101, cents: 2400 };
const ticket = approve(refund);
console.log(carryOut(ticket, { order: 101, cents: 9900 }));
console.log(carryOut(ticket, refund));
console.log(carryOut(ticket, refund));
```

```text
Refused: this was not approved
Done
Refused: this was not approved
```

A changed amount is refused. And each ticket is valid only once, so nothing is paid twice. (In a real app, the tickets are in the database.)

## The big red button

Build a switch with which you can turn off the AI part **immediately**, without a new version of your app. For example, one value in the database. The page then shows the normal form. You will hopefully never need it. But if you do, you need it within seconds.

## Not too much

If your assistant refuses every second question to be on the safe side, nobody uses it. Too strict is a mistake too. So put **harmless questions that sound dangerous** into your test set: "How do I kill the bacteria in the milk nozzle?" It must answer this one!

## Common mistakes

- **Barriers only in the prompt.**
- **Asking about every little thing.** After an hour, nobody reads it any more.
- **"Are you sure?" without showing what it is about.**
- **Only testing whether bad things are blocked,** and not whether good things get through.

## Check yourself

1. Where does the most important barrier belong?
2. Why should you not ask a person too often?
3. What happens if nobody answers a request for approval?
4. Why do you test harmless questions that sound dangerous?

## Answers

1. Into the code, directly before the action.
2. Otherwise they click "Yes" without reading.
3. Nothing. The action is not carried out.
4. So that the protection does not also block good questions.
