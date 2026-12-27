# Talha Zubair — Interactive 3D Portfolio

An interactive, scroll-driven 3D portfolio built with **React**, **Three.js**, and **Vite** — designed as a `208 m` architectural corridor you walk through instead of a static résumé.

**Live Site:** [talha-portfolio-2.vercel.app](https://talha-portfolio-2.vercel.app/)

---

## About

I'm **Talha Zubair**, an **AI Systems, Full-Stack & Technical Content Engineer** based in Lahore, Pakistan. I've spent 2+ years working with teams including **InvoZone**, **Innoviast**, **Devonicx**, and **Clan Group**, building RAG assistants, full-stack React web apps, data systems, and structured technical SEO content engines.

---

## Key Features

- **Scroll-Driven 3D Corridor:** Smooth camera rail powered by Three.js with day-to-night lighting transitions from Plaza to Contact.
- **Opening Double-Door Portal:** Scroll-activated architectural doors inside the hero monument frame.
- **Interactive 3D Companions:** Playful Tom & Jerry-inspired characters with raycast hover feedback, tickle/click animations, and speech bubbles.
- **Animated Custom Cursor:** Desktop-only colorful rotating ring and glowing dot cursor that expands over interactive elements and 3D mascots.
- **Station-Synced HUD:** Fixed overlay tracking scroll progress across Home, About, Expertise, Experience, Selected Work, and Contact.
- **Case Studies, Articles & Résumé:** Hash-routed modals (`#/work/...`, `#/writing/...`) and a built-in printable résumé view.
- **Polish & Utilities:** Ambient sound toggle, live Lahore local clock, manual theme toggle, custom `TZ` monogram favicon, and Open Graph link preview tags.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, PostCSS
- **3D & Motion:** Three.js, Framer Motion, Lenis (smooth scroll)
- **Linting:** Oxlint
- **Deployment:** Vercel

---

## Project Structure

```text
my-portfolio/
├── public/
│   ├── favicon.svg              # Custom TZ monogram tab icon
│   ├── icons.svg                # Shared SVG icons
│   └── talha.jpg                # Portrait used in 02 About
├── src/
│   ├── assets/                  # Static image and SVG assets
│   ├── components/
│   │   ├── About.jsx
│   │   ├── ArticleModal.jsx     # Writing / article modal
│   │   ├── CaseStudyModal.jsx   # Project case study modal
│   │   ├── ContactFooter.jsx
│   │   ├── CorridorWorld3D.jsx  # Three.js corridor, doors & 3D mascots
│   │   ├── CustomCursor.jsx     # Colorful animated circle cursor
│   │   ├── Experience.jsx
│   │   ├── Expertise.jsx
│   │   ├── Hero.jsx
│   │   ├── Navbar.jsx           # Fixed top pill navigation
│   │   ├── Preloader.jsx        # Entry loader
│   │   ├── PrintableResume.jsx  # Print / save as PDF résumé view
│   │   ├── ReactiveStage.jsx
│   │   ├── SelectedWork.jsx
│   │   └── TunnelHUD.jsx        # Scroll-synced overlay HUD
│   ├── data/
│   │   └── portfolioData.js     # Portfolio copy, projects & experience
│   ├── hooks/
│   │   ├── useAmbientSound.js
│   │   ├── useLenis.js
│   │   ├── useLocalClock.js
│   │   └── useStageVars.js
│   ├── styles/                  # Additional stylesheet modules
│   ├── App.css
│   ├── App.jsx                  # Main layout, routing & scroll progress
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── .oxlintrc.json
├── index.html                   # Page title, TZ favicon & OG preview tags
├── package.json
├── package-lock.json
├── postcss.config.js
└── README.md
```

---

## Run Locally

```bash
git clone [https://github.com/](https://github.com/)<your-github-username>/talha-portfolio-2-.git
cd talha-portfolio-2-
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Connect

- **Live Portfolio:** [https://talha-portfolio-2.vercel.app/](https://talha-portfolio-2.vercel.app/)
- **LinkedIn:** (https://www.linkedin.com/in/talhazubair212/)
- **Email:** [zubairtalha@gmail.com]

*Best viewed on desktop for the full 3D experience.*
