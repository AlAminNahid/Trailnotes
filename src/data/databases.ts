import type { Roadmap } from "@/types/roadmap";

export const databases: Roadmap = {
  slug: "databases",
  title: "Databases",
  description:
    "SQL with PostgreSQL, good design, indexes and transactions, databases from TypeScript, then MongoDB and Redis.",
  icon: "database",
  status: "live",
  sections: [
    {
      id: "topics",
      name: "Topics",
      kind: "topics",
      groups: [
        {
          id: "database-fundamentals",
          title: "Database Fundamentals",
          items: [
            { id: "what-is-a-database", title: "What is a database?" },
            { id: "tables-rows-and-keys", title: "Tables, rows and keys" },
            { id: "kinds-of-databases", title: "Kinds of databases" },
            {
              id: "how-an-app-talks-to-a-database",
              title: "How an app talks to a database",
            },
            { id: "setting-up-postgresql", title: "Setting up PostgreSQL" },
          ],
        },
        {
          id: "sql",
          title: "SQL",
          items: [
            { id: "creating-tables", title: "Creating tables" },
            { id: "data-types", title: "Data types" },
            { id: "adding-data", title: "Adding data" },
            { id: "reading-data", title: "Reading data" },
            { id: "sorting-and-limiting", title: "Sorting and limiting" },
            { id: "null", title: "NULL: the missing value" },
            {
              id: "changing-and-deleting",
              title: "Changing and deleting data",
            },
            { id: "counting-and-grouping", title: "Counting and grouping" },
            {
              id: "relationships-and-foreign-keys",
              title: "Relationships and foreign keys",
            },
            { id: "joins", title: "Joins: putting tables together" },
            {
              id: "left-joins",
              title: "LEFT JOIN: keep everything on the left",
            },
            { id: "subqueries-and-cte", title: "Questions inside questions" },
            { id: "text-dates-and-case", title: "Text, dates and conditions" },
            { id: "window-functions", title: "Window functions" },
            {
              id: "project-sales-report",
              title: "Project: coffee shop sales report",
            },
            { id: "project-library", title: "Project: library questions" },
          ],
        },
        {
          id: "database-design",
          title: "Database Design",
          items: [
            { id: "from-idea-to-tables", title: "From an idea to tables" },
            {
              id: "patterns-you-will-meet-again",
              title: "Patterns you will meet again",
            },
            { id: "normalization", title: "Normalization: each fact once" },
            { id: "constraints", title: "Constraints: rules in the database" },
            { id: "choosing-ids", title: "Choosing ids" },
            { id: "json-in-a-table", title: "JSON in a table" },
            {
              id: "project-food-delivery",
              title: "Project: food delivery database",
            },
          ],
        },
        {
          id: "fast-and-safe",
          title: "Fast and Safe",
          items: [
            { id: "how-an-index-works", title: "How an index works" },
            {
              id: "choosing-the-right-index",
              title: "Choosing the right index",
            },
            { id: "reading-a-query-plan", title: "Reading a query plan" },
            {
              id: "finding-and-fixing-slow-queries",
              title: "Finding and fixing slow queries",
            },
            { id: "transactions", title: "Transactions: all or nothing" },
            { id: "two-people-at-once", title: "Two people at the same time" },
            { id: "locks-and-deadlocks", title: "Locks and deadlocks" },
            {
              id: "views-functions-and-triggers",
              title: "Views, functions and triggers",
            },
            { id: "users-and-permissions", title: "Users and permissions" },
            { id: "backups", title: "Backups" },
            { id: "project-ticket-shop", title: "Project: ticket shop" },
          ],
        },
        {
          id: "databases-in-your-app",
          title: "Databases in Your App",
          items: [
            {
              id: "connecting-from-typescript",
              title: "Connecting from TypeScript",
            },
            {
              id: "sql-injection-and-parameters",
              title: "SQL injection and parameters",
            },
            {
              id: "pools-and-transactions-in-code",
              title: "Pools and transactions in code",
            },
            { id: "migrations", title: "Migrations: changing tables safely" },
            { id: "drizzle-and-prisma", title: "Drizzle and Prisma" },
            {
              id: "testing-database-code",
              title: "Testing code with a database",
            },
            {
              id: "project-expense-tracker",
              title: "Project: expense tracker",
            },
          ],
        },
        {
          id: "mongodb",
          title: "MongoDB",
          items: [
            { id: "what-is-mongodb", title: "What is MongoDB?" },
            { id: "setting-up-mongodb", title: "Setting up MongoDB" },
            { id: "reading-documents", title: "Reading documents" },
            { id: "changing-documents", title: "Changing documents" },
            { id: "embed-or-reference", title: "Embed or reference?" },
            {
              id: "aggregation",
              title: "Aggregation: calculating step by step",
            },
            {
              id: "indexes-and-rules",
              title: "Indexes, rules and transactions",
            },
            {
              id: "project-product-catalogue",
              title: "Project: product catalogue",
            },
          ],
        },
        {
          id: "redis",
          title: "Redis",
          items: [
            { id: "what-is-redis", title: "What is Redis?" },
            { id: "redis-data-types", title: "The data types of Redis" },
            { id: "caching", title: "Caching: remembering results" },
            {
              id: "limits-sessions-and-locks",
              title: "Limits, sessions and locks",
            },
          ],
        },
      ],
    },
  ],
};
