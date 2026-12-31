import type { Roadmap } from "@/types/roadmap";

export const frontend: Roadmap = {
  slug: "frontend",
  title: "Frontend Engineering",
  description:
    "Everything that runs in the browser: HTML for structure, CSS and Tailwind for style, JavaScript and TypeScript for behaviour, and React and Next.js for building whole apps.",
  icon: "window",
  status: "live",
  sections: [
    {
      id: "topics",
      name: "Topics",
      kind: "topics",
      groups: [
        {
          id: "html",
          title: "HTML",
          items: [
            {
              id: "what-is-html-and-how-a-web-page-works",
              title: "What is HTML and how a web page works",
            },
            { id: "text-content", title: "Text content" },
            { id: "links-and-images", title: "Links and images" },
            { id: "lists", title: "Lists" },
            { id: "tables", title: "Tables" },
            { id: "project-recipe-page", title: "Project: recipe page" },
            { id: "forms-and-inputs", title: "Forms and inputs" },
            {
              id: "audio-video-and-embeds",
              title: "Audio, video and embeds",
            },
            { id: "page-layout", title: "Page layout" },
            { id: "semantic-html", title: "Semantic HTML" },
            { id: "accessibility-basics", title: "Accessibility basics" },
            {
              id: "project-sign-up-form",
              title: "Project: accessible sign-up form",
            },
            { id: "metadata-and-seo", title: "Metadata and SEO" },
            { id: "modern-html", title: "Modern HTML" },
          ],
        },
        {
          id: "css",
          title: "CSS",
          items: [
            {
              id: "what-is-css-and-how-to-add-it",
              title: "What is CSS and how to add it",
            },
            { id: "selectors", title: "Selectors" },
            {
              id: "pseudo-classes-and-pseudo-elements",
              title: "Pseudo-classes and pseudo-elements",
            },
            {
              id: "cascade-inheritance-and-specificity",
              title: "Cascade, inheritance and specificity",
            },
            { id: "colours-and-backgrounds", title: "Colours and backgrounds" },
            { id: "text-and-fonts", title: "Text and fonts" },
            { id: "the-box-model", title: "The box model" },
            { id: "css-units", title: "CSS units" },
            { id: "css-variables", title: "CSS variables" },
            { id: "project-profile-card", title: "Project: profile card" },
            { id: "display", title: "Display" },
            { id: "positioning", title: "Positioning" },
            { id: "flexbox", title: "Flexbox" },
            { id: "css-grid", title: "CSS Grid" },
            {
              id: "responsive-design-and-media-queries",
              title: "Responsive design and media queries",
            },
            { id: "common-layout-patterns", title: "Common layout patterns" },
            {
              id: "debugging-layouts-with-devtools",
              title: "Debugging layouts with DevTools",
            },
            {
              id: "project-navigation-and-hero",
              title: "Project: responsive navigation and hero",
            },
            {
              id: "project-pricing-page",
              title: "Project: pricing page with Grid",
            },
            { id: "images-and-icons", title: "Images and icons in CSS" },
            {
              id: "shadows-filters-and-shapes",
              title: "Shadows, filters and shapes",
            },
            {
              id: "transitions-and-transforms",
              title: "Transitions and transforms",
            },
            { id: "animations", title: "Animations" },
            { id: "modern-css", title: "Modern CSS" },
            { id: "organising-css", title: "Organising CSS" },
            {
              id: "project-landing-page",
              title: "Project: landing page with dark mode",
            },
          ],
        },
        {
          id: "tailwind-css",
          title: "Tailwind CSS",
          items: [
            { id: "what-is-tailwind-css", title: "What is Tailwind CSS?" },
            { id: "setting-up-tailwind", title: "Setting up Tailwind" },
            {
              id: "reading-and-finding-classes",
              title: "How to read and find classes",
            },
            { id: "spacing-and-sizing", title: "Spacing and sizing" },
            { id: "colours-and-backgrounds", title: "Colours and backgrounds" },
            { id: "text-and-fonts", title: "Text and fonts" },
            {
              id: "borders-corners-and-shadows",
              title: "Borders, corners and shadows",
            },
            { id: "project-profile-card", title: "Project: profile card" },
            { id: "flexbox-with-tailwind", title: "Flexbox with Tailwind" },
            { id: "grid-with-tailwind", title: "Grid with Tailwind" },
            { id: "positioning-and-layers", title: "Positioning and layers" },
            { id: "responsive-design", title: "Responsive design" },
            {
              id: "project-landing-page",
              title: "Project: responsive landing page",
            },
            {
              id: "hover-focus-and-other-states",
              title: "Hover, focus and other states",
            },
            { id: "dark-mode", title: "Dark mode" },
            {
              id: "transitions-and-animations",
              title: "Transitions and animations",
            },
            {
              id: "your-own-design-with-theme",
              title: "Your own design with @theme",
            },
            {
              id: "keeping-tailwind-code-clean",
              title: "Keeping Tailwind code clean",
            },
            {
              id: "project-dashboard",
              title: "Project: dashboard with dark mode",
            },
          ],
        },
        {
          id: "javascript-and-typescript",
          title: "JavaScript and TypeScript",
          items: [
            {
              id: "what-are-javascript-and-typescript",
              title: "What are JavaScript and TypeScript?",
            },
            {
              id: "setting-up-and-running-both",
              title: "Setting up and running both",
            },
            { id: "variables-and-types", title: "Variables and types" },
            {
              id: "numbers-text-and-operators",
              title: "Numbers, text and operators",
            },
            { id: "conditions", title: "Conditions" },
            { id: "loops", title: "Loops" },
            { id: "functions", title: "Functions" },
            { id: "arrays", title: "Arrays" },
            { id: "objects", title: "Objects" },
            { id: "project-shopping-bill", title: "Project: shopping bill" },
            {
              id: "describing-data-type-and-interface",
              title: "Describing data: type and interface",
            },
            {
              id: "this-or-that-union-types",
              title: '"This or that": union types and null',
            },
            { id: "map-filter-and-reduce", title: "map, filter and reduce" },
            {
              id: "destructuring-spread-and-optional-chaining",
              title: "Destructuring, spread and ?.",
            },
            { id: "modules", title: "Splitting code into modules" },
            { id: "handling-errors", title: "Handling errors" },
            {
              id: "finding-and-changing-page-elements",
              title: "Finding and changing page elements",
            },
            { id: "events-and-forms", title: "Events and forms" },
            {
              id: "saving-data-in-the-browser",
              title: "Saving data in the browser",
            },
            { id: "project-to-do-list", title: "Project: to-do list" },
            {
              id: "promises-async-and-await",
              title: "Promises, async and await",
            },
            { id: "getting-data-with-fetch", title: "Getting data with fetch" },
            {
              id: "project-search-app",
              title: "Project: search app with live data",
            },
            { id: "scope-and-closures", title: "Scope and closures" },
            { id: "classes-and-this", title: "Classes and this" },
            { id: "generics", title: "Generics" },
            { id: "useful-built-in-types", title: "Useful built-in types" },
            {
              id: "how-javascript-runs",
              title: "How JavaScript runs: the event loop",
            },
            {
              id: "typescript-in-a-real-project",
              title: "TypeScript in a real project",
            },
            {
              id: "project-expense-tracker",
              title: "Project: expense tracker",
            },
          ],
        },
        {
          id: "react",
          title: "React",
          items: [
            { id: "what-is-react", title: "What is React?" },
            { id: "setting-up-react", title: "Setting up React" },
            { id: "components-and-jsx", title: "Components and JSX" },
            { id: "props", title: "Props" },
            { id: "conditions-and-lists", title: "Conditions and lists" },
            { id: "styling-in-react", title: "Styling in React" },
            { id: "project-menu-page", title: "Project: menu page" },
            { id: "handling-events", title: "Handling events" },
            { id: "state", title: "State: the memory of a component" },
            {
              id: "objects-and-lists-in-state",
              title: "Objects and lists in state",
            },
            { id: "forms-in-react", title: "Forms in React" },
            { id: "sharing-state", title: "Sharing state between components" },
            { id: "project-coffee-order", title: "Project: coffee order" },
            { id: "thinking-in-react", title: "Thinking in React" },
            {
              id: "effects",
              title: "Effects: connecting to the outside world",
            },
            {
              id: "when-you-do-not-need-an-effect",
              title: "When you do not need an effect",
            },
            { id: "refs", title: "Refs: reaching an element" },
            { id: "loading-data", title: "Loading data" },
            { id: "custom-hooks", title: "Your own hooks" },
            {
              id: "project-book-search",
              title: "Project: book search in React",
            },
            { id: "reducers", title: "Reducers: many changes in one place" },
            { id: "context", title: "Context: data for everyone" },
            { id: "redux-toolkit", title: "Redux Toolkit" },
            { id: "zustand", title: "Zustand" },
            { id: "routing", title: "Several pages with React Router" },
            { id: "forms-with-actions", title: "Forms with actions" },
            {
              id: "loading-screens-and-errors",
              title: "Suspense and error boundaries",
            },
            { id: "performance", title: "Making React fast" },
            { id: "testing-components", title: "Testing components" },
            {
              id: "structure-and-good-habits",
              title: "Structure and good habits",
            },
            { id: "shadcn-ui", title: "shadcn/ui: ready-made components" },
            { id: "project-order-board", title: "Project: order board" },
          ],
        },
        {
          id: "nextjs",
          title: "Next.js",
          items: [
            { id: "what-is-nextjs", title: "What is Next.js?" },
            { id: "setting-up-nextjs", title: "Setting up Next.js" },
            { id: "pages-and-layouts", title: "Pages and layouts" },
            { id: "links-and-navigation", title: "Links and navigation" },
            {
              id: "dynamic-pages",
              title: "Dynamic pages: one file for many addresses",
            },
            {
              id: "styling-fonts-and-images",
              title: "Styling, fonts and images",
            },
            { id: "project-cafe-website", title: "Project: café website" },
            {
              id: "server-and-client-components",
              title: "Server and Client Components",
            },
            {
              id: "loading-data-on-the-server",
              title: "Loading data on the server",
            },
            {
              id: "showing-something-while-people-wait",
              title: "Showing something while people wait",
            },
            {
              id: "remembering-results-with-use-cache",
              title: 'Remembering results with "use cache"',
            },
            {
              id: "error-and-not-found-pages",
              title: 'Error and "not found" pages',
            },
            {
              id: "search-and-filters-in-the-address",
              title: "Search and filters in the address",
            },
            { id: "project-book-catalogue", title: "Project: book catalogue" },
            { id: "working-with-a-database", title: "Working with a database" },
            {
              id: "server-actions",
              title: "Server Actions: changing something",
            },
            {
              id: "forms-with-checks",
              title: "Forms with checks and messages",
            },
            { id: "refreshing-data", title: "Refreshing remembered data" },
            { id: "route-handlers", title: "Route Handlers: your own API" },
            {
              id: "environment-variables",
              title: "Environment variables and secrets",
            },
            { id: "login", title: "Login and permissions" },
            { id: "proxy", title: "Proxy: before the page is reached" },
            { id: "metadata-and-seo", title: "Metadata and SEO" },
            { id: "making-it-fast", title: "Making it fast" },
            { id: "testing-nextjs", title: "Testing a Next.js app" },
            { id: "going-live", title: "Going live" },
            {
              id: "project-table-reservations",
              title: "Project: table reservations",
            },
          ],
        },
      ],
    },
  ],
};
