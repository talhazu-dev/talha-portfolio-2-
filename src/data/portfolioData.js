export const portfolioData = {
  brand: {
    name: "Talha Zubair",
    shortLabel: "TZ",
    studioName: "Talha Zubair",
    studioUrl: "https://talha-portfolio-eosin-seven.vercel.app/",
    email: "zubairtalha212@gmail.com",
    city: "Lahore, Pakistan",
    timezone: "Asia/Karachi",
    ambientLabel: "Grid 001 / 217 m",
    availability: "Open to new projects",
    year: 2026,
  },

  nav: [
    { index: "01", label: "Home", href: "#home" },
    { index: "02", label: "About", href: "#about" },
    { index: "03", label: "Expertise", href: "#expertise" },
    { index: "04", label: "Experience", href: "#experience" },
    { index: "05", label: "Selected work", href: "#work" },
    { index: "06", label: "Contact", href: "#contact" },
  ],

  hero: {
    headlineLine1: "Talha Zubair —",
    headlineLine2: "turning complex systems",
    headlineLine3: "into measurable growth.",
    subhead:
      "I build RAG assistants, full-stack React web apps, and structured technical SEO content engines that help B2B teams ship faster and rank higher.",
    badgeTitle: "AI Systems & Full-Stack",
    badgeSub: "InvoZone • Innoviast • Devonicx • Clan Group • 2+ yrs exp",
    role: "AI Systems, Full-Stack & Technical Content Engineer",
    disciplines: [
      { label: "AI & LLM Systems", href: "#expertise", tabId: "pillar-1" },
      { label: "Content Engineering & SEO", href: "#expertise", tabId: "pillar-2" },
      { label: "Frontend & Web", href: "#expertise", tabId: "pillar-3" },
      { label: "Data & Systems", href: "#expertise", tabId: "pillar-4" },
    ],
  },

  about: {
    headline: "Bridging AI engineering and product strategy to ship faster.",
    bio: "I’m an AI Systems Engineer and Full-Stack Web Developer who turns complex ideas into production-ready digital systems—from RAG assistants and custom AI chatbots to headless CMS pipelines and responsive React applications. I bridge the gap between engineering and product strategy, solving bottlenecks in automation, structured data, and user experience so teams can ship faster and scale with confidence.",
    stats: [
      { value: "4.9", label: "Client rating" },
      { value: "1,500+", label: "Hours / Audits delivered" },
      { value: "100%", label: "Job success" },
      { value: "25+", label: "Projects completed" },
    ],
    workedWith: [
      "InvoZone",
      "Innoviast",
      "Devonicx",
      "The Ranking Geeks",
      "Clan Group",
    ],
  },

  expertise: [
    {
      id: "pillar-1",
      title: "AI & LLM Systems",
      summary:
        "Designing grounded RAG pipelines, custom chatbots, and prompt workflows that retrieve accurate domain context and automate real business operations.",
      technologies: ["Python", "LangChain", "Vector DB", "OpenAI", "Streamlit"],
    },
    {
      id: "pillar-2",
      title: "Content Engineering & SEO",
      summary:
        "Building scalable B2B content systems powered by headless CMS schemas, JSON-LD markup, and competitor gap analysis—turning editorial ops into a repeatable organic growth engine.",
      technologies: [
        "Sanity CMS",
        "GROQ",
        "JSON-LD",
        "Technical SEO",
        "Semrush",
        "Content Systems",
        "Competitor Gap Analysis",
      ],
    },
    {
      id: "pillar-3",
      title: "Frontend & Web",
      summary:
        "Crafting fast, responsive, and accessible web interfaces built for smooth user experiences—turning product logic into clean, production-ready code.",
      technologies: ["React", "TypeScript", "Tailwind CSS", "Vercel"],
    },
    {
      id: "pillar-4",
      title: "Data & Systems",
      summary:
        "Engineering normalized relational databases, audit logging, and core software systems built for strict data integrity and long-term reliability.",
      technologies: ["SQL Server", "T-SQL", "SSMS", "RDBMS", "C++", "DSA", "OOP", "File Handling"],
    },
  ],

  experience: {
    now: [
      {
        tag: "Content Engineering",
        title: "InvoZone",
        role: "Associate Technical Content Engineer · Lahore, Pakistan",
        description:
          "Leading technical SEO, internal linking architecture, and B2B content production across HealthTech, FinTech, AI, and Cybersecurity—delivering scalable, search-ready assets that drive organic growth.",
        linkLabel: "LinkedIn profile",
        linkUrl: "https://www.linkedin.com/in/talhazubair212/",
      },
      {
        tag: "Independent",
        title: "Upwork & Consulting",
        role: "AI Systems · Full-Stack Web · Technical SEO",
        description:
          "Partnering with startups and B2B teams to build custom AI workflows, responsive web apps, and structured SEO content engines that drive measurable growth.",
        linkLabel: "View profile",
        linkUrl: "https://www.upwork.com/freelancers/~01b44dfcbb947ca5cf?mp_source=share",
      },
    ],
    before: [
      {
        tag: "Previous",
        title: "Innoviast & Devonicx",
        role: "AI Chatbot Developer Intern · Senior Sales Rep (2026)",
        description:
          "Integrated custom AI chatbots for Middle East business websites, built Python/Streamlit tools like ResumeMatcher and EduBot, and led outbound client acquisition for web and software projects.",
      },
      {
        tag: "Milestone",
        title: "Superior University · BSCS",
        role: "Lahore, Pakistan · 2024 – 2028",
        description:
          "Pursuing a Bachelor of Science in Computer Science while shipping full-stack web apps, RAG assistants, and automated SEO content pipelines.",
      },
    ],
    featuredIn: [
      { name: "GitHub · talhazu-dev", url: "https://github.com/talhazu-dev" },
      { name: "LinkedIn", url: "https://www.linkedin.com/in/talhazubair212/" },
    ],
  },

  work: {
    featured: [
      {
        slug: "structuraflow",
        domain: "Headless CMS · Programmatic SEO",
        title: "StructuraFlow",
        role: "Content Engineer & Architect",
        summary:
          "Built a modular Sanity CMS schema and Python automation pipeline to programmatically generate and publish SEO-structured B2B service pages with JSON-LD.",
        challenge:
          "Scaling B2B service pages across verticals while keeping headings, slugs, meta descriptions, tech stacks, and structured FAQ schema consistent without manual bottlenecks.",
        solution:
          "Designed modular TypeScript 'servicePage' schemas in Sanity Studio with built-in SEO guardrails, configured GROQ API queries for frontend payloads, and built a Python automation script to push structured pages and FAQPage JSON-LD markup via API.",
        impact: ["Automated B2B page publishing", "Built-in FAQPage JSON-LD & SEO guardrails"],
        stack: ["TypeScript", "Sanity CMS", "GROQ", "Python", "JSON-LD", "React"],
        liveUrl: "https://github.com/talhazu-dev/StructuraFlow",
      },
     {
        slug: "ai-prompt-craft-studio",
        domain: "Generative AI · Frontend Web",
        title: "AI Prompt Craft Studio",
        role: "Full-Stack Web Developer",
        summary:
          "Interactive prompt engineering studio deployed on Vercel to optimize, test, and generate high-performing LLM prompts.",
        challenge:
          "Teams and creators needed a fast, structured workspace to iterate on LLM prompts and evaluate variations instead of testing ad-hoc in raw chat boxes.",
        solution:
          "Designed and deployed a responsive React and Tailwind CSS web app integrated with the OpenAI API, featuring dynamic UI components for structured prompt crafting and refinement.",
        impact: ["Live deployment on Vercel", "Streamlined LLM prompt testing"],
        stack: ["React", "Tailwind CSS", "Vercel", "OpenAI API"],
        liveUrl: "https://prompt-craft-inno-viast.vercel.app/",
      },
      {
        slug: "rag-assistant",
        domain: "AI Systems · NLP",
        title: "RAG Assistant",
        role: "AI Systems Engineer",
        summary:
          "Architected a Retrieval-Augmented Generation system using vector embeddings and semantic search for accurate, domain-specific answers.",
        challenge:
          "Standard LLMs often hallucinate or lack context when answering queries grounded in specialized internal documents.",
        solution:
          "Built a Python-based RAG pipeline using LangChain, a Vector DB, OpenAI embeddings, and a Streamlit interface to retrieve precise document context before generating responses.",
        impact: [
          "Reduced hallucinations via grounded retrieval",
          "Semantic search over custom knowledge",
        ],
        stack: ["Python", "LangChain", "Vector DB", "OpenAI", "Streamlit"],
        liveUrl: "https://rag-assistant-inno-viast.vercel.app/"
      },
      {
        slug: "invozone-seo-content-engine",
        domain: "B2B SaaS · Technical SEO",
        title: "Multi-Vertical SEO Content System",
        role: "Associate Technical Content Engineer",
        summary:
          "Delivered high-converting service pages, case studies, and technical blogs across HealthTech, Cybersecurity, and Arabic verticals.",
        challenge:
          "Competing in high-difficulty B2B tech SERPs required structured competitor gap analysis, clean heading hierarchies, and scalable content workflows.",
        solution:
          "Applied content reverse-engineering, Semrush keyword research, and technical SEO best practices to produce service pages, hire pages, case studies, and e-commerce copy aligned with search intent.",
        impact: [
          "Elevated organic search visibility",
          "Multi-vertical delivery across HealthTech & Cybersecurity",
        ],
        stack: ["Semrush", "Technical SEO", "Content Systems", "Competitor Gap Analysis"],
        liveUrl: "https://seo.invozone.com/content-scorer.html"
      },
    ],
    more: [
      {
        slug: "bus-management-system",
        title: "Bus Management System",
        domain: "Systems Programming · DSA",
        role: "Software Developer",
        summary:
          "Dynamic transportation management system built in C++ with core data structures and persistent file storage.",
        challenge:
          "Needed an efficient, reliable console system to handle dynamic bookings, queues, and reversible actions without losing data on exit.",
        solution:
          "Architected the application in C++ using OOP principles, Linked Lists, FCFS Queues, and Undo history Stacks backed by file handling persistence.",
        impact: ["Dynamic FCFS scheduling & Undo history", "Full file data persistence"],
        stack: ["C++", "DSA", "OOP", "File Handling"],
      },
      {
        slug: "bank-management-system",
        title: "Bank Management System",
        domain: "Database Engineering · SQL",
        role: "Database Developer",
        summary:
          "Secure relational database schema with automated Stored Procedures, Views, and Audit Logs for core banking operations.",
        challenge:
          "Core banking workflows require strict data integrity, transaction traceability, and controlled access across relational tables.",
        solution:
          "Designed and implemented a normalized RDBMS schema in SQL Server using T-SQL and SSMS, automating operations with Stored Procedures, Views, and Audit Logs.",
        impact: ["Automated audit trail logging", "Normalized relational integrity"],
        stack: ["SQL Server", "T-SQL", "SSMS", "RDBMS"],
      },
    ],
  },

  writing: [
    {
      slug: "pentest-vs-vulnerability-assessment",
      date: "2026",
      readTime: "10 min read",
      title: "Penetration Testing vs. Vulnerability Assessment: Cost, Scope, and Key Differences",
      excerpt:
        "A single data breach now costs businesses $4.99 million on average. Here's how penetration testing and vulnerability assessments compare on cost, scope, and which one your business needs.",
      body: [
        "Penetration testing and vulnerability assessments both identify security weaknesses, yet they serve very different purposes. A vulnerability assessment systematically identifies, evaluates, and prioritizes potential risks across networks, applications, and cloud infrastructure—primarily through automated scanning paired with manual validation.",
        "Penetration testing goes a step further by simulating controlled, real-world attacks to prove whether those weaknesses can actually be exploited. Testers investigate attack paths across web apps, APIs, and internal networks, delivering exploitation evidence and remediation guidance that helps teams fix the highest-risk gaps first.",
        "In practice, most growing businesses benefit from combining both: running regular vulnerability assessments for broad visibility and scheduling targeted penetration tests before major releases or architecture changes. Confirming asset counts, manual testing depth, and retesting terms upfront keeps security budgets predictable.",
      ],
    },
    {
      slug: "ai-and-machine-learning-in-fintech",
      date: "2026",
      readTime: "9 min read",
      title: "How Fintech Companies Can Benefit From Artificial Intelligence and Machine Learning",
      excerpt:
        "AI and machine learning help fintech companies detect fraud, automate operations, and deliver personalized financial experiences while managing risk and compliance.",
      body: [
        "Financial institutions process massive volumes of transactions and customer records daily. By adopting AI and machine learning, fintech platforms can move beyond rigid rules—analyzing historical spending patterns, locations, and account behavior to flag anomalies and prevent fraud before losses occur.",
        "Beyond fraud detection, AI powers faster credit risk assessments, 24/7 customer support chatbots, automated payment exception handling, and anti-money laundering (AML) monitoring. Still, fintech teams must ensure strong data security, human oversight, and explainable decisions to meet regulatory expectations like CFPB guidance.",
        "The most effective adoption path starts small: pick one high-friction bottleneck, clean and secure the underlying data, integrate via secure APIs, and continuously monitor model accuracy against shifting customer behavior and NIST AI risk management practices.",
      ],
    },
    {
      slug: "cybersecurity-for-startups",
      date: "2026",
      readTime: "8 min read",
      title: "A Beginner's Guide To Cybersecurity For Startups",
      excerpt:
        "A practical roadmap covering common threats, low-cost security essentials, US compliance expectations (HIPAA, PCI DSS, SOC 2), and incident planning for early-stage teams.",
      body: [
        "Startups operate with lean teams and dozens of connected cloud tools, meaning a single stolen password or infected device can halt operations and expose customer records. Protecting email, banking, customer data, and cloud services from day one prevents costly disruptions and builds early customer trust.",
        "You don't need an enterprise security department to build a strong baseline. Start by listing critical assets, enforcing unique passwords with multi-factor authentication (MFA), applying least-privilege access controls, enabling automatic software updates, and testing regular offline backups—paired with basic phishing awareness training.",
        "As your startup scales in the US, align early with applicable regulations like HIPAA, PCI DSS, and state breach-notification laws—and understand customer-driven expectations such as SOC 2 reports before enterprise sales cycles begin.",
      ],
    },
    {
      slug: "security-review-before-software-deployment",
      date: "2026",
      readTime: "9 min read",
      title: "How to Conduct a Security Review Before Software Deployment",
      excerpt:
        "Software flaws cause 20% of data breaches. Learn how to run a structured pre-deployment security review covering code, APIs, cloud configs, and CI/CD pipelines.",
      body: [
        "A pre-deployment security review evaluates application code, third-party dependencies, APIs, and cloud infrastructure before changes reach production. Catching issues like exposed API keys, broken access controls, or misconfigured storage during development costs far less than responding to a live breach.",
        "Combine automated and manual checks across the release lifecycle: run SAST on source code, DAST in staging environments, SCA for vulnerable dependencies, and targeted API security testing against the OWASP API Security Top 10. Lock down CI/CD pipelines with role-based permissions, secrets management, and automated security gates.",
        "Never treat passing scans as an automatic green light. Prioritize critical findings, verify fixes through retesting, obtain formal sign-off from engineering, QA, and security owners, and prepare a tested rollback plan before releasing to production.",
      ],
    },
    {
      slug: "healthcare-software-development-cost",
      date: "2026",
      readTime: "10 min read",
      title: "Healthcare Software Development Cost Breakdown",
      excerpt:
        "Planning a healthcare software budget? Explore realistic 2026 cost ranges, EHR and HIPAA integration drivers, hidden expenses, and how to compare vendor quotes.",
      body: [
        "Published 2026 vendor estimates place healthcare software budgets anywhere from $40,000–$80,000 for a focused MVP to $200,000–$500,000+ for enterprise platforms. Final pricing depends heavily on workflow complexity, supported platforms (web, iOS, Android), and whether the system connects with EHRs, labs, or billing tools.",
        "Beyond core engineering, compliance and interoperability drive major cost differences. Implementing HIPAA safeguards (encryption, audit logs, role-based access, BAAs) and HL7 FHIR integrations requires dedicated architecture and testing—plus ongoing budget for vendor fees, data migration, cloud hosting, and independent security reviews.",
        "To compare estimates fairly, evaluate proposals against identical requirements and look beyond the headline number. Factor in total cost of ownership (TCO)—including initial development, excluded integration fees, contingency reserves, and recurring annual maintenance.",
      ],
    },
  ],

  contact: {
    headline: "Ready to build something great?",
    subhead:
      "Need an AI system, a technical SEO audit, or a full-stack web build? Let’s talk through your goals and ship something that scales.",
    socials: [
      { label: "LinkedIn", handle: "in/talhazubair212", url: "https://www.linkedin.com/in/talhazubair212/" },
      { label: "GitHub", handle: "talhazu-dev", url: "https://github.com/talhazu-dev" },
      {
        label: "Upwork",
        handle: "View profile",
        url: "https://www.upwork.com/freelancers/~01b44dfcbb947ca5cf?mp_source=share",
      },
      { label: "Instagram", handle: "@_talhaa._._", url: "https://www.instagram.com/_talhaa._._/" },
    ],
    coupon: {
      enabled: true,
      message: "Glad you made it to the end. Use coupon",
      code: "TALHAFREE",
      perk: "to get your free consultation.",
    },
  },
};