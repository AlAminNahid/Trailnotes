export type RoadmapIcon =
  | "code"
  | "graph"
  | "layers"
  | "window"
  | "server"
  | "database"
  | "ai";

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Topic {
  id: string;
  title: string;
  subtopics?: string[];
}

export interface Problem {
  id: string;
  number: number;
  title: string;
  slug: string;
  leetcodeId: number;
  difficulty: Difficulty;
  premium?: boolean;
}

export interface Group<T> {
  id: string;
  title: string;
  note?: string;
  items: T[];
}

export type Section =
  | { id: string; name: string; kind: "topics"; groups: Group<Topic>[] }
  | { id: string; name: string; kind: "problems"; groups: Group<Problem>[] };

export interface Roadmap {
  slug: string;
  title: string;
  description: string;
  icon: RoadmapIcon;
  sections: Section[];
}
