---
title: Showing examples
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Sometimes you can describe something for a long time, and nobody understands it. Then you show an example, and everything is clear. It is exactly the same with models.

## Think of a dance step

"Put your left foot diagonally behind the right one, and turn at the same time …" Nobody can follow this. Somebody shows it once, and you do it too.

## With and without examples

You want to sort messages from guests into three groups. What is "urgent"? You could write half a page. Or you show it:

```ts
// sort-messages.ts
import { ask } from "./ai.ts";

const system = `Sort messages from guests of a café into: urgent, question, praise.
Answer with one word only.

<examples>
<example>
<message>There is glass in my cake!</message>
<answer>urgent</answer>
</example>
<example>
<message>I am waiting outside, and the door is locked although it is 9 o'clock.</message>
<answer>urgent</answer>
</example>
<example>
<message>Do you also have oat milk?</message>
<answer>question</answer>
</example>
<example>
<message>I left my umbrella with you yesterday. Not a problem, I will come by next week.</message>
<answer>question</answer>
</example>
<example>
<message>Best cappuccino in town. Although the music was a bit loud.</message>
<answer>praise</answer>
</example>
</examples>`;

const messages = [
  "My daughter is allergic to nuts and has just eaten a brownie. Were there any in it?",
  "The new chairs are great!",
];
for (const message of messages) {
  console.log(await ask(`<message>${message}</message>`, system), "|", message);
}
```

A possible output:

```text
urgent | My daughter is allergic to nuts and has just eaten a brownie. Were there any in it?
praise | The new chairs are great!
```

The first message is a *question*, with a question mark. And yet it is urgent. The examples have shown what matters: danger and time.

This method is called **few-shot prompting**: with a few examples. Without any, it is called *zero-shot*.

## Which examples are good?

**Three to five** are usually enough. More important than the number is the choice:

1. **Real ones.** Take genuine messages, and not invented perfect ones.
2. **Different ones.** Short and long, friendly and angry.
3. **The difficult ones.** The border between two groups is the most interesting place. In the example above: the lost umbrella is *not* urgent.
4. **All groups.** If every example is "urgent", everything will be urgent.

## The model imitates everything

Not only what you *want* to show! If all your examples are short, all the answers will be short. If each one begins with "Hello", every answer begins with "Hello". If the first three are always "urgent", it learns something about the order.

Look at your examples and ask: "What do they have in common that I did not intend?"

## Examples for style

Examples are strongest when it is about something that you can hardly describe, such as the tone:

```text
<example>
<facts>Cheesecake, homemade, today only</facts>
<text>Made this morning. Gone by four.</text>
</example>
<example>
<facts>New opening hours, from 7 o'clock</facts>
<text>We now get up earlier than you do.</text>
</example>
```

Could you put this tone into words? Hardly. The model gets it at once.

## Where do the examples come from?

- **From your own work:** how did people answer until now?
- **From mistakes:** each time the model gets something wrong, that is a candidate for an example.
- **From the model itself:** let it suggest ten different ones. But check each one!

## Examples or rules?

Both. The rule explains the *why*, and the examples show the *how*. If they contradict each other, the model usually follows the examples.

## Common mistakes

- **Only easy examples.**
- **An example with a mistake in it.** It will be imitated faithfully.
- **Using your test cases as examples too.** Then you test whether it can copy. Keep them separate.
- **Twenty examples where three are enough.** You pay for them with each call.

## Check yourself

1. What is few-shot prompting?
2. How many examples do you usually need?
3. Why do you show difficult cases?
4. All your examples have exactly two sentences. What happens?

## Answers

1. You show the model a few examples of good answers.
2. Three to five.
3. The border between two groups is where most mistakes happen.
4. The model will also write two sentences, even if you did not want that.
