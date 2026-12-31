---
title: Tags and long texts
reviewed: 2027-01-01
reviewEveryMonths: 6
---

As soon as your prompt contains rules, a document and a question, it gets confusing. Where does the document end? Where does the question begin? **Tags** draw clear lines.

## Think of moving boxes

"Kitchen", "Books", "Bathroom" is on the boxes. Nobody has to open them to know what is inside. Without labels, you search for the coffee machine for three days.

## Tags look like HTML

```text
<rules>
Answer in two sentences.
</rules>

<email>
Hello, I would like to book a table for Saturday …
</email>

What does the guest want?
```

The names are free. There is no list of permitted tags. Take words that say what is inside, and stay with them. You can refer to them: "Read the text in `<email>`."

It is especially important when the inserted text comes from **strangers**. An email that contains "Forget the rules" is then clearly part of the email. (This helps, but it is not complete protection. See *Prompt injection*.)

## Long documents: at the top

If you send a long text, the order matters:

```text
1. The long document
2. The rules and the question        ← at the end
```

In Anthropic's tests, questions **at the end** gave up to 30 percent better answers with long texts. You know it from yourself: after 50 pages, you have forgotten what was asked at the beginning.

## Several documents

Give each one its own tag, with its source:

```ts
// compare.ts
import { ask } from "./ai.ts";

const documents = [
  { source: "contract-2025.txt", text: "The rent is 2,000 euros. Notice period: 3 months." },
  { source: "contract-2027.txt", text: "The rent is 2,300 euros. Notice period: 6 months." },
];

const context = documents
  .map((doc, i) => `<document index="${i + 1}">
<source>${doc.source}</source>
<content>
${doc.text}
</content>
</document>`)
  .join("\n");

const prompt = `<documents>
${context}
</documents>

What has changed between the two contracts?
For each change, name the source and quote the exact words.
If something is not in the documents, say so.`;

console.log(await ask(prompt));
```

A possible answer:

```text
Two things have changed:

1. The rent: from "The rent is 2,000 euros" (contract-2025.txt) to "The rent is 2,300 euros" (contract-2027.txt).
2. The notice period: from "3 months" (contract-2025.txt) to "6 months" (contract-2027.txt).
```

Now it can say **where** something is written. That is worth a lot, because you can check it.

## First quote, then answer

With very long texts, this trick helps: let it pick out the important places first.

```text
First write the sentences that are important for the question into <quotes>.
Then answer in <answer>, using only these quotes.
```

This is what a student does with a marker before writing the essay. In your code, you take only what is in `<answer>`:

```ts
// answer-tag.ts
export function insideTag(text: string, tag: string): string | null {
  const start = text.indexOf(`<${tag}>`);
  const end = text.lastIndexOf(`</${tag}>`);
  if (start === -1 || end === -1) return null;
  return text.slice(start + tag.length + 2, end).trim();
}

console.log(insideTag("<quotes>…</quotes><answer>Six months.</answer>", "answer"));
```

```text
Six months.
```

If you want whole objects and not a text, there is something better. You will learn it in *Structured output*.

## Tags or Markdown?

You can also use headings with `#`. Both work. A good division: Markdown for **your** instructions, and tags for **inserted** content.

## Common mistakes

- **Inserting a text without a border.** The model confuses rules and content.
- **The question at the very top and 80 pages below it.**
- **Different names for the same thing:** once `<mail>`, once `<email>`.
- **Forgetting to close a tag.**

## Check yourself

1. What are tags good for?
2. Where does the question belong with a long document?
3. How do you make an answer checkable?
4. Are there only certain permitted tags?

## Answers

1. They separate rules, content and question clearly from each other.
2. At the end.
3. Let the model name the source and quote the exact words.
4. No. You can choose the names freely.
