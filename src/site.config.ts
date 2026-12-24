import { validateSiteConfig } from "./lib/config.ts";

export const siteConfig = validateSiteConfig({
  siteUrl: "https://amoeba.ashwinkumar577.workers.dev",
  title: "Amoeba",
  description:
    "A warm concrete brutalist developer blog and portfolio theme built with Astro 7 and Tailwind CSS v4.",
  author: {
    name: "Demo Author",
    role: "Software Engineer",
    bio: "Notes on systems engineering, web performance, and static-first developer tooling.",
    email: "hello@example.com",
    location: "Remote, UTC",
    expertise: [
      "Static Architecture",
      "HTTP Caching",
      "Web Performance",
      "TypeScript Tooling",
      "Design Systems",
      "Technical SEO",
    ],
    credentials: [
      {
        role: "Senior Systems Engineer",
        org: "Example Infrastructure Lab",
        period: "2023 to Present",
        summary:
          "Designs edge caching policies, build pipelines, and zero-backend documentation platforms.",
      },
      {
        role: "Frontend Platform Engineer",
        org: "Northwind Web Tools",
        period: "2020 to 2023",
        summary:
          "Led design-system architecture, Core Web Vitals remediation, and accessibility audits.",
      },
      {
        role: "Open-Source Maintainer",
        org: "Community Projects",
        period: "2018 to Present",
        summary:
          "Publishes minimal TypeScript libraries, Markdown analyzers, and static theme templates.",
      },
    ],
    editorialPolicy:
      "Every technical note is written from direct implementation work and checked against current official documentation and local builds. Corrections and substantive updates are tracked explicitly with publication and updated dates.",
  },
  locale: "en-US",
  language: "en",
  statusText: "Available for technical writing & open-source collaboration",
  postsPerPage: 10,
  tagNoindexMinPosts: 1,
  repoUrl: "https://github.com/Aashwin-Kumar/amoeba",
  navLinks: [
    { label: "Writing", href: "/posts" },
    { label: "Projects", href: "/projects" },
    { label: "About", href: "/about" },
  ],
  socialLinks: [
    {
      label: "GitHub",
      url: "https://github.com/Aashwin-Kumar",
      icon: "github",
    },
    {
      label: "X",
      url: "https://x.com/example",
      icon: "x",
    },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/example",
      icon: "linkedin",
    },
    {
      label: "Facebook",
      url: "https://www.facebook.com/example",
      icon: "facebook",
    },
    {
      label: "Threads",
      url: "https://www.threads.net/@example",
      icon: "threads",
    },
  ],
  features: {
    enableGiscus: false,
    enableLightbox: true,
    enableRawMarkdown: true,
    enableLlmsTxt: true,
    enableHeadingAnchors: true,
    enableShareButtons: true,
  },
});
