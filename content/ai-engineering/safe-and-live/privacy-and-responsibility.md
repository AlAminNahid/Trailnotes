---
title: Privacy and responsibility
reviewed: 2027-01-01
reviewEveryMonths: 6
---

With each call, you send data to another company. And your app influences what people believe and decide. Both come with duties. This note gives you a good basis. It does not replace a lawyer.

## Think of a doctor's surgery

What you say there stays there. The surgery asks only for what is necessary for the treatment. And the receptionist does not discuss your illness on the phone in front of everybody. Nobody has to remind them. It is simply part of the job.

## Five questions about your data

Before you send anything to a model:

1. **What** am I sending? Are there names, addresses, health data in it?
2. **Do I need that?** For the question "Is this email a complaint?", the model does not need the sender's name.
3. **Where** does it go? Which company, which country?
4. **How long** is it kept there? Is anything trained with it?
5. **Do the people know?** Is it in your privacy policy?

You find the answers to 3 and 4 in the contract of your provider. The rules for the paid API are usually different from those for the free chat app. Read both. And look at each model separately: some require that requests are kept for a while for safety checks.

In Europe, you usually need a **data processing agreement** with the provider. Large providers have one ready.

## Sending less

```ts
// redact.ts
const PATTERNS: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[EMAIL]"],
  [/\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b/g, "[IBAN]"],
  [/\+?\d[\d ()/-]{7,}\d/g, "[PHONE]"],
];

export function redact(text: string): string {
  return PATTERNS.reduce((result, [pattern, label]) => result.replace(pattern, label), text);
}

console.log(redact("I am Mina (mina@mail.com, +49 30 1234567). Please pay to DE89 3704 0044 0532 0130 00. Table 4, 2 lattes."));
```

```text
I am Mina ([EMAIL], [PHONE]). Please pay to [IBAN]. Table 4, 2 lattes.
```

This is good, but not perfect. *Mina* is still there. Patterns find what has a fixed form. Names are difficult. So the best protection stays: **do not collect it in the first place, or do not send it along.**

## Your logs are data too

For debugging, you want to save every conversation. In it, there is everything that people have told you! So:

- Decide how long you keep it, for example 30 days. Then it is deleted automatically.
- Not everybody in the company may read it.
- If a person asks for their data to be deleted, you must also find them **here**, and in the notes of the agent, and in your vector database.

## Honesty

- **Say that it is an AI.** In the EU, this has been a legal duty for chatbots since August 2026. It is also simply fair.
- **Say that it can be wrong,** where it matters.
- **Mark generated pictures and sound** if they look real.
- **Show a way to a person.** Always.

## Fairness

Models have learned from texts by people, and with them, also our prejudices. Test it: take the same job application, and change only the name. Does the result change? Then you must not use it like that.

It is safer still: **do not let AI decide about people.** Who gets the job, the flat, the loan, the place at university? Here laws in many countries, in the EU the *AI Act*, set strict requirements. AI may sort and prepare. A person decides, and can explain it.

## Whose text is it?

- What you put in: may you do that? A customer's contract, a colleague's photo, a bought book?
- What comes out: check important texts before you publish them. You are responsible for it, and not the model. "The AI wrote it" is not an excuse.

## A short test

Imagine that the newspaper reports tomorrow about exactly what your app does. Which sentence would be embarrassing? Change that first.

## Common mistakes

- **Sending the whole customer record, although two fields are enough.**
- **Keeping the logs for ever.**
- **A bot with a human name and photo,** without saying that it is a bot.
- **Trying out real customer data in some free tool.**

## Check yourself

1. Which two questions do you ask first before you send data?
2. Why are your logs sensitive?
3. What must a chatbot in the EU tell the user?
4. How can you test whether your app is fair?

## Answers

1. What am I sending, and do I need all of it?
2. They contain everything that people have written.
3. That it is an AI.
4. Change only the name or a similar characteristic, and compare the results.
