import type { Roadmap } from "@/types/roadmap";

export const comingSoon: Roadmap[] = [
  {
    slug: "ai-engineering",
    title: "AI Engineering",
    description:
      "LLMs, prompting, retrieval, agents, evaluation and shipping AI features.",
    icon: "ai",
    status: "soon",
    planned: [
      "LLM basics",
      "Prompting",
      "RAG",
      "Agents and tools",
      "Evaluation",
    ],
  },
  {
    slug: "databases",
    title: "Databases",
    description:
      "SQL, modelling, indexing, transactions and when to pick NoSQL.",
    icon: "database",
    status: "soon",
    planned: ["SQL", "Normalization", "Indexes", "Transactions", "NoSQL"],
  },
];
