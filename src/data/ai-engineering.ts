import type { Roadmap } from "@/types/roadmap";

export const aiEngineering: Roadmap = {
  slug: "ai-engineering",
  title: "AI Engineering",
  description:
    "How LLMs work, prompting, apps with the API, RAG, tools and agents, evaluation, and going live safely.",
  icon: "ai",
  status: "live",
  sections: [
    {
      id: "topics",
      name: "Topics",
      kind: "topics",
      groups: [
        {
          id: "llm-basics",
          title: "LLM Basics",
          items: [
            { id: "what-is-ai-engineering", title: "What is AI engineering?" },
            { id: "how-an-llm-works", title: "How an LLM works" },
            {
              id: "tokens-and-context",
              title: "Tokens and the context window",
            },
            { id: "what-llms-cannot-do", title: "What LLMs cannot do well" },
            { id: "choosing-a-model", title: "Choosing a model" },
            { id: "your-first-call", title: "Your first call" },
          ],
        },
        {
          id: "prompting",
          title: "Prompting",
          items: [
            { id: "a-good-prompt", title: "What makes a good prompt?" },
            { id: "system-prompts", title: "System prompts" },
            { id: "showing-examples", title: "Showing examples" },
            { id: "tags-and-long-texts", title: "Tags and long texts" },
            { id: "thinking-and-effort", title: "Thinking and effort" },
            { id: "prompts-are-code", title: "Prompts are code" },
            { id: "project-product-texts", title: "Project: product texts" },
          ],
        },
        {
          id: "building-with-the-api",
          title: "Building with the API",
          items: [
            { id: "conversations", title: "Conversations" },
            { id: "streaming", title: "Streaming" },
            { id: "structured-output", title: "Structured output" },
            { id: "images-and-pdfs", title: "Images and PDFs" },
            { id: "errors-and-retries", title: "Errors, limits and retries" },
            {
              id: "costs-and-prompt-caching",
              title: "Costs and prompt caching",
            },
            { id: "ai-in-nextjs", title: "An AI feature in Next.js" },
            { id: "project-inbox-sorter", title: "Project: inbox sorter" },
          ],
        },
        {
          id: "rag",
          title: "RAG: Answers from Your Documents",
          items: [
            { id: "why-rag", title: "What is RAG, and why?" },
            { id: "embeddings", title: "Embeddings: meaning as numbers" },
            { id: "splitting-documents", title: "Splitting documents" },
            { id: "vector-search", title: "Vector search with PostgreSQL" },
            { id: "answers-with-sources", title: "Answers with sources" },
            { id: "better-search", title: "Better search" },
            { id: "measuring-search", title: "Measuring the search" },
            {
              id: "project-handbook-assistant",
              title: "Project: handbook assistant",
            },
          ],
        },
        {
          id: "tools-and-agents",
          title: "Tools and Agents",
          items: [
            { id: "giving-the-model-tools", title: "Giving the model tools" },
            { id: "the-agent-loop", title: "The agent loop" },
            { id: "designing-good-tools", title: "Designing good tools" },
            { id: "workflows-or-agents", title: "Workflow or agent?" },
            { id: "workflow-patterns", title: "Four workflow patterns" },
            { id: "memory-and-long-tasks", title: "Memory and long tasks" },
            { id: "mcp", title: "MCP: tools for every AI app" },
            {
              id: "project-order-assistant",
              title: "Project: order assistant",
            },
          ],
        },
        {
          id: "evaluation",
          title: "Evaluation",
          items: [
            { id: "why-you-need-evals", title: "Why you need evals" },
            { id: "building-a-test-set", title: "Building a test set" },
            { id: "grading-with-code", title: "Grading with code" },
            { id: "grading-with-a-model", title: "Grading with a model" },
            { id: "improving-with-evals", title: "Improving with evals" },
            { id: "project-eval-lab", title: "Project: eval lab" },
          ],
        },
        {
          id: "safe-and-live",
          title: "Safe and Live",
          items: [
            { id: "prompt-injection", title: "Prompt injection" },
            { id: "guardrails-and-approval", title: "Guardrails and approval" },
            {
              id: "privacy-and-responsibility",
              title: "Privacy and responsibility",
            },
            { id: "making-it-faster", title: "Making it faster" },
            { id: "watching-it-live", title: "Watching it live" },
            {
              id: "open-models-and-fine-tuning",
              title: "Open models and fine-tuning",
            },
            { id: "going-live-checklist", title: "Going live" },
            {
              id: "project-support-assistant",
              title: "Project: support assistant",
            },
          ],
        },
      ],
    },
  ],
};
