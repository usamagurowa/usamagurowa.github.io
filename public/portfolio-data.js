/**
 * ============================================================================
 * PORTFOLIO CONFIGURATION — EDIT THIS FILE TO PERSONALIZE YOUR PORTFOLIO!
 * ============================================================================
 * Everything on the page (your name, single picture, About Me, Skills,
 * Projects built so far, and Social Handles) is controlled from this file.
 * Save the file and refresh your browser to see your changes immediately.
 */

window.PORTFOLIO_DATA = {
  // 1. BASIC PROFILE & SINGLE PICTURE
  profile: {
    name: "Usama Hassan",                  // <-- Change to your full name
    brandMark: "UH",                      // <-- Initials shown in the navbar logo
    role: "Computer Science Student · Full-Stack Web Dev (React & Node/Flask)",
    availability: "Open to opportunities", // <-- Status badge text
    location: "Jalingo, Nigeria",          // <-- Your city or Remote
    tagline: "Hi, I'm Usama Hassan. I build modern web apps.",
    // YOUR SINGLE PICTURE:
    // Replace `public/assets/profile.jpg` with your own photo (keep the same filename)
    // OR update the path below to your image filename or URL.
    picture: "./assets/profile.jpg",
    pictureAlt: "Portrait of Usama Hassan",
    email: "usamahassangurowa@gmail.com",  // <-- Your email address
    githubUrl: "https://github.com/usamagurowa",
    resumeUrl: "#projects",               // <-- Link to your PDF resume (e.g. "./assets/resume.pdf")
  },

  // 2. ABOUT ME SECTION
  about: {
    heading: "Crafting reliable software from idea to production.",
    paragraphs: [
      "I am a passionate software developer based in Nigeria, focused on building robust full-stack applications. Following my 6-month Industrial Training (SIWES) internship, I have hands-on experience designing relational databases, building RESTful APIs with Node.js and Python Flask, and crafting responsive user interfaces with React.js.",
      "When I'm not coding, you'll find me hitting the gym, exploring new culinary tech ideas, or tackling complex algorithmic challenges.",
    ],
    highlights: [
      { value: "6 Mo", label: "SIWES Internship" },
      { value: "Full-Stack", label: "React · Node · Flask" },
      { value: "100%", label: "Responsive & Clean" },
    ],
    details: [
      { label: "Location", value: "Jalingo, Nigeria" },
      { label: "GitHub", value: "@usamagurowa" },
      { label: "Current Stack", value: "React.js, Node.js, Python Flask, SQL" },
      { label: "Status", value: "Open to Internships, Freelance & Full-Time" },
    ],
  },

  // 3. MY SKILLS SECTION
  skills: [
    {
      category: "Frontend",
      description: "Building responsive, accessible, and fluid interfaces.",
      items: [
        { name: "HTML5 & Semantic Markup", level: 95 },
        { name: "CSS3 / Tailwind / Modern Layout", level: 92 },
        { name: "JavaScript (ES6+)", level: 90 },
        { name: "React / Next.js", level: 85 },
      ],
    },
    {
      category: "Backend & Data",
      description: "Designing clean APIs, authentication, and databases.",
      items: [
        { name: "Node.js & Express", level: 85 },
        { name: "REST APIs & OAuth 2.0", level: 82 },
        { name: "PostgreSQL / MongoDB", level: 78 },
        { name: "Python", level: 75 },
      ],
    },
    {
      category: "Tools & Workflow",
      description: "Shipping reliably with modern developer workflows.",
      items: [
        { name: "Git & GitHub", level: 92 },
        { name: "VS Code & Chrome DevTools", level: 94 },
        { name: "Figma to Code", level: 84 },
        { name: "Vercel / Netlify / Docker", level: 80 },
      ],
    },
  ],

  // 4. PROJECTS I HAVE BUILT SO FAR
  // Add, edit, or remove objects in this array to showcase your own work.
  projects: [
    {
      title: "PulseTask — Team Kanban Workspace",
      category: "Full-Stack",
      year: "2026",
      featured: true,
      description:
        "A real-time task and sprint board with drag-and-drop columns, GitHub issue syncing, role permissions, and instant keyboard shortcuts.",
      tech: ["React", "Node.js", "PostgreSQL", "WebSockets"],
      liveUrl: "https://example.com/pulsetask",
      repoUrl: "https://github.com/usamagurowa",
    },
    {
      title: "FinTrack — Personal Expense Dashboard",
      category: "Web Apps",
      year: "2026",
      featured: true,
      description:
        "Clean budgeting and analytics web app with interactive charts, monthly savings goals, CSV export, and dark/light theme support.",
      tech: ["JavaScript", "Chart.js", "CSS Grid", "LocalStorage"],
      liveUrl: "https://example.com/fintrack",
      repoUrl: "https://github.com/usamagurowa",
    },
    {
      title: "DevSnap — Code Snippet Organizer",
      category: "Full-Stack",
      year: "2025",
      featured: false,
      description:
        "Searchable personal library for saving, tagging, and sharing syntax-highlighted code snippets with GitHub OAuth sign-in.",
      tech: ["HTML/CSS", "Node.js", "GitHub OAuth", "SQLite"],
      liveUrl: "https://example.com/devsnap",
      repoUrl: "https://github.com/usamagurowa",
    },
    {
      title: "Ember & Bean — Cafe Ordering Experience",
      category: "UI / Design",
      year: "2025",
      featured: false,
      description:
        "Modern responsive storefront with interactive menu filtering, cart drawer, custom drink modifiers, and smooth page transitions.",
      tech: ["HTML5", "Modern CSS", "Vanilla JS"],
      liveUrl: "https://example.com/ember-bean",
      repoUrl: "https://github.com/usamagurowa",
    },
  ],

  // 5. SOCIAL HANDLES
  // Replace the `handle` and `url` values with your own social media accounts.
  // Supported icons: github, linkedin, x, instagram, youtube, whatsapp, email
  socials: [
    {
      platform: "GitHub",
      icon: "github",
      handle: "@usamagurowa",
      url: "https://github.com/usamagurowa",
    },
    {
      platform: "LinkedIn",
      icon: "linkedin",
      handle: "Usama Hassan",
      url: "https://www.linkedin.com/feed/",
    },
    {
      platform: "X (Twitter)",
      icon: "x",
      handle: "X Profile",
      url: "https://x.com/home",
    },
    {
      platform: "YouTube",
      icon: "youtube",
      handle: "YouTube Channel",
      url: "https://www.youtube.com/",
    },
    {
      platform: "WhatsApp",
      icon: "whatsapp",
      handle: "+234 706 714 4519",
      url: "https://wa.me/2347067144519",
    },
    {
      platform: "Email",
      icon: "email",
      handle: "usamahassangurowa@gmail.com",
      url: "mailto:usamahassangurowa@gmail.com",
    },
  ],
};
