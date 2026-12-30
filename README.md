# YUKTI — *The Universe Within You* (`Gyannverse`)

[![Live Demo](https://img.shields.io/badge/Live%20App-gyannverse.vercel.app-D8B978?style=for-the-badge)](https://gyannverse.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-samruddhigangane17%2Fgyannverse-1e1b4b?style=for-the-badge&logo=github)](https://github.com/samruddhigangane17/gyannverse)

**Live Deployment:** https://gyannverse.vercel.app  
**Source Repository:** https://github.com/samruddhigangane17/gyannverse

**YUKTI** (*Gyannverse*) is a mythology-inspired interactive 3D web universe designed to nurture cognitive clarity, logical thinking, creativity, sustained attention, emotional awareness, and mindfulness through calm mini-games and reflective practices rooted in the **Panch Tatva** (the five elements of nature).

> **Tagline:** *"THE UNIVERSE WITHIN YOU"*

---

## Core Experience & Features

- **Cinematic Entrance & Story Flow (`/`, `/story`)**: Cosmic particle emblem opening, skippable scroll-driven narrative introduction to the five elements, Krishna silhouette, and seamless transition into the universe.
- **Interactive Five-Island 3D Universe (`/world`)**: Five floating elemental realms surrounding the golden **Kalpavriksha** tree, complete with interactive hover/focus zoom, daily quest highlighting (`Today's Elemental Quest`), keyboard navigation (`1–5`, `Arrow` keys, `K`), and a link to the Lore Codex.
- **Five Cognitive Mini-Games (`/island/[slug]` & `/play/[gameId]`)**:
  - **Prithvi (Earth) — Memory Garden** (`memory-garden`): Pattern and sequence recall challenge with randomized replay boards and full arrow-key/Enter navigation.
  - **Jal (Water) — Emotion Match** (`emotion-match`): Empathetic reflection scenarios exploring everyday emotions and thoughtful responses.
  - **Agni (Fire) — Logic Forge** (`logic-forge`): Calm, step-by-step pattern and reasoning puzzles.
  - **Vayu (Air) — Focus Finder** (`focus-finder`): Distraction-resilient attention scanning with full keyboard navigation.
  - **Akash (Space) — Cosmic Shapes** (`cosmic-shapes`): Spatial alignment and constellation rotation puzzles with keyboard rotation/alignment controls.
- **Shanti Sthal — Mindfulness Sanctuary (`/shanti`)**: Two-stage 3D moonlight lotus sanctuary featuring **Krishna's Guidance & Mahabharat Saar** mood reflections plus five calming activities:
  - *Breathe with Lotus* (guided pacing + optional spoken **Voice Breath Cues** + Bansuri Flute / Calm Pad audio toggles)
  - *Ripple Meditation* (interactive water ripples with authentic water ripple sound effect)
  - *Sound of Nature* (multi-layer mixer: **Bansuri Flute Meditation**, **Cosmic Calm Pad**, **Mountain Stream**, **Night Rain**, and **Temple Chimes**)
  - *Mindful Observation* (sanctuary prompts + local, unsaved gratitude reflection)
  - *Calm Pause (1–5m)* (1, 2, or 5-minute breath anchor or untimed open pause with completion logging)
  - *Meta-Awareness Drill* (30-minute deep study/reading timer with 5-minute check-in chimes: *"Was my mind wandering?"*)
- **Science-Backed Focus Guide (`/focus-guide`)**: Interactive companion lab covering aerobic movement, 7–8h rest, single-tasking readiness checks, five neural exercises connected to YUKTI realms, a 30-second **Detailed Visualization Studio**, and single-task focus anchor launcher.
- **Krishna Wisdom Companion (`KrishnaMentorDrawer`)**: Slide-over mentor drawer accessible across `/world`, `/island/[slug]`, and `/shanti` offering **Daily Shloka + Modern Takeaway**, **Realm Lore**, **Game Hints**, and non-intrusive mood guidance.
- **Panch Tatva Lore Codex (`/codex`)**: Collectible shrine unlocking elemental relics, parables, and mantras—plus the *Golden Kalpavriksha Crown*—as element crystals awaken.
- **Journey Dashboard & Accessibility (`/dashboard`, `/profile`)**: Tracks crystals (`0–5`), gentle streaks (never punishes missed days), Kalpavriksha growth, achievement badges, session history, sound/volume controls, **Reduced Motion**, **Untimed Mode**, **High-Contrast Typography**, JSON backup export/import, **Weekly Reflection (`.md`)** export, and optional Supabase Cloud Sync.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Language** | Next.js `16.5.3` (App Router, Turbopack, Cache Components), React `19.3.1`, TypeScript `5` |
| **3D & Motion** | Three.js, `@react-three/fiber`, `@react-three/drei`, GSAP, Framer Motion |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/turbopack`), Lucide React, Recharts |
| **State & Audio** | Zustand (`persist`), Web Audio API (`LayeredShantiMixer`, `CosmicPadEngine`) + HTML5 Audio + Web Speech API |
| **Optional Cloud Persistence** | Supabase Auth & PostgREST (`supabase/schema.sql` with RLS) |

---

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Cinematic YUKTI entrance & cosmic emblem landing |
| `/story` | Scroll-choreographed introduction to YUKTI and the five elements |
| `/world` | Interactive 3D Panchabhoomi Five-Island World Map & Kalpavriksha |
| `/island/[slug]` | Element-specific 3D diorama, difficulty quick-select, and launch panel |
| `/play/[gameId]` | Unified `GameShell` wrapping each of the five cognitive mini-games |
| `/shanti` | Shanti Sthal 3D moonlight lotus sanctuary, Meta-Awareness Drill & meditation audio mixer |
| `/focus-guide` | Science-Backed Focus Guide, readiness checklist, visualization studio & anchor builder |
| `/codex` | Panch Tatva Lore Codex & unlocked artifact shrine |
| `/dashboard` | Progress overview, streaks, skill breakdown, achievements & session log |
| `/profile` | Seeker profile, accessibility toggles, data backups, reflection export & cloud sync |
| `/check-in` | Optional, skippable pre-session emotional check-in (local only, never uploaded) |

---

## Getting Started Locally

### Prerequisites
- **Node.js** LTS (`>= 20`) and **npm**

### Installation & Run

```bash
git clone https://github.com/samruddhigangane17/gyannverse.git
cd gyannverse
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local development server (`next dev`) |
| `npm run build` | Build production bundle (`next build`) |
| `npm run start` | Run production server (`next start`) |
| `npm run lint` | Run ESLint across the codebase (`eslint`) |

### Verification & Tests

```bash
# Run unit & safety QA test suites (12 tests)
node --import ./tests/ts-loader.mjs --test tests/emotion-match.test.ts tests/store.test.ts tests/qa-audit.test.ts

# Typecheck + Lint + Production build
npx next typegen && npx tsc --noEmit && npm run lint && npm run build
```

---

## Optional Supabase Cloud Sync Setup

YUKTI works completely out-of-the-box in **Guest / Local Mode** via Zustand (`localStorage`). To enable multi-device cloud sync on `/profile`:

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase **SQL Editor** to create the RLS-protected `public.user_sanctuary` table.
2. Copy `.env.example` to `.env.local` (or add these keys in Vercel Project Settings):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
3. Never commit `.env.local` or any `service_role` key to Git.

---

## Core Design, Safety & Accessibility Principles

1. **Unified Game Contract (`types/index.ts`)**: Every mini-game under `games/` implements `GameProps` (`difficulty`, `onComplete`, `onExit`) inside the shared `GameShell`.
2. **Non-Clinical Wellbeing Design**: No medical claims, clinical diagnoses, or overall "brain scores". Emotional check-ins and Shanti Sthal sessions are optional and can be skipped or stopped anytime.
3. **Accessibility First**: All sound, voice cues, and music start **off** by default; **Reduced Motion**, **Untimed Mode**, **High-Contrast Typography**, and keyboard-first mini-game navigation are built in.
4. **Fair Progression**: Element crystals are awarded once per realm without duplicating counts on replay, and daily streaks encourage consistency without punishing missed days.

---

## Team Ownership (`M1` – `M5`)

| Member | Role | Focus Areas |
| --- | --- | --- |
| **M1** | Coordinator & QA | `games/emotion-match/`, `tests/`, `README.md` |
| **M2** | UI/UX & Experience | `app/page.tsx`, `app/shanti/`, `app/globals.css`, `components/ui/`, `components/shanti/`, `games/cosmic-shapes/`, `public/` |
| **M3** | Frontend & World | `app/layout.tsx`, `app/world/`, `app/island/`, `components/layout/`, `components/world/`, `games/focus-finder/`, `package.json` |
| **M4** | Game Framework & Guide | `app/play/`, `app/profile/`, `components/games/`, `components/krishna/`, `games/logic-forge/` |
| **M5** | Data & Progress | `app/dashboard/`, `components/dashboard/`, `store/`, `types/`, `lib/`, `games/memory-garden/` |
