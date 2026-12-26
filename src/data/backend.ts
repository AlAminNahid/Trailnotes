import type { Roadmap } from "@/types/roadmap";

export const backend: Roadmap = {
  slug: "backend",
  title: "Backend Engineering",
  description:
    "How backends work, from first principles: servers, requests, data and trust.",
  icon: "server",
  status: "live",
  sections: [
    {
      id: "topics",
      name: "Topics",
      kind: "topics",
      groups: [
        {
          id: "backend-fundamentals",
          title: "Backend Fundamentals",
          items: [
            { id: "what-is-a-backend", title: "What is a backend?" },
            { id: "how-a-backend-works", title: "How a backend works" },
            { id: "why-we-need-backends", title: "Why we need backends" },
            { id: "how-a-frontend-works", title: "How a frontend works" },
            {
              id: "why-backend-logic-cannot-live-in-the-frontend",
              title: "Why backend logic cannot live in the frontend",
            },
          ],
        },
      ],
    },
  ],
};
