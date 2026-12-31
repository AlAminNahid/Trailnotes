import type { Roadmap } from "@/types/roadmap";

export const systemDesign: Roadmap = {
  slug: "system-design",
  title: "System Design",
  description:
    "How large applications are planned: the building blocks, how they scale, and how to keep them safe.",
  icon: "layers",
  sections: [
    {
      id: "topics",
      name: "Topics",
      kind: "topics",
      groups: [
        {
          id: "foundations-of-system-design",
          title: "Foundations of system design",
          items: [
            { id: "what-is-system-design", title: "What is system design?" },
            {
              id: "design-levels-hld-and-lld",
              title: "Design levels: HLD and LLD",
            },
            {
              id: "building-blocks-of-a-large-system",
              title: "Building blocks of a large system",
            },
            { id: "choosing-a-database", title: "Choosing a database" },
            { id: "scaling", title: "Scaling" },
            { id: "testing-a-system", title: "Testing a system" },
            { id: "security-basics", title: "Security basics" },
            { id: "backup-and-archival", title: "Backup and archival" },
          ],
        },
      ],
    },
  ],
};
