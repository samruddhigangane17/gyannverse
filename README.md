# Gyannverse

Interactive wellbeing & cognitive exploration world built with Next.js (App Router), React, TypeScript, Tailwind CSS, Zustand, Framer Motion, Recharts, and Lucide React.

## Getting Started (For All Team Members)

```bash
git clone https://github.com/samruddhigangane17/gyannverse.git
cd gyannverse
npm install
npm run dev   # http://localhost:3000
```

> **Note:** Check Node.js LTS and npm are installed. Do **not** commit `.env.local`, secrets, or large generated assets.

---

## T01: Scope, MVP Checklist, User Flow & Acceptance Criteria (M1)

### 1. Confirmed MVP Decisions (P0 vs P1)
- **P0 (MVP):** Guest/local mode with Zustand `persist`, English UI (translation-ready strings), 2D/2.5D five-island world map, five React/DOM mini-games behind `GameProps`, optional skippable emotional check-in (not saved), Shanti Sthal mindfulness zone, Dashboard (streaks, sessions, island progress, achievements), and Profile (sound off by default, difficulty, reduced motion, untimed mode, reset demo data).
- **P1 (Post-MVP only if P0 is stable):** Supabase authentication & cloud save (`M5`), Hindi text (`M1`).

### 2. Primary User Flow
1. **Landing (`/`)** → User reads calm introduction and clicks primary CTA to enter the world.
2. **World Map (`/world`)** → Five Panchabhoomi islands (`Prithvi`, `Agni`, `Jal`, `Vayu`, `Akash`) plus Kalpavriksha growth visual, optional Krishna Guide, and optional skippable emotional check-in.
3. **Island Overview (`/island/[slug]`)** → Introduces the element, cognitive focus, and launches the island's mini-game.
4. **Game Route (`/play/[gameId]`)** → Shared `GameShell` wraps the isolated mini-game module, tracks duration, awards a crystal **once** per island, and allows replay or exit anytime.
5. **Shanti Sthal (`/shanti`)** → Optional *Breathe with Lotus* and *One-Minute Pause* exercises, stoppable at any moment.
6. **Dashboard (`/dashboard`) & Profile (`/profile`)** → Shows accurate session history, streaks, crystals, and badges; Profile controls sound, difficulty, reduced motion, untimed mode, and demo reset.

### 3. MVP Checklist (P0)
- [x] Repo, routes, `GameProps` contract, and persisted Zustand store (`T03`–`T05` starter)
- [ ] Design tokens & landing page (`T02`, `T07` — M2)
- [ ] `AppShell`, 5-island map, and `/island/[slug]` (`T06`, `T08`, `T09` — M3)
- [ ] Shared `GameShell` & results screen (`T10` — M4)
- [ ] 5 Mini-games: Memory Garden (`T11` M5), Logic Forge (`T12` M4), Emotion Match (`T13` M1), Focus Finder (`T14` M3), Cosmic Shapes (`T15` M2)
- [ ] Single-award crystal & island progress (`T16` — M5)
- [ ] Krishna Guide & skippable emotional check-in (`T17`, `T18` — M4)
- [ ] Shanti Sthal mindfulness (`T19` — M2)
- [ ] Dashboard, Kalpavriksha growth, Profile preferences, Cultural wording review (`T20`–`T23`)
- [ ] Cross-device/a11y QA, Vercel deploy, and 2–3 min demo rehearsal (`T24`–`T26` — M1)

### 4. Acceptance Criteria (Definition of Done)
A feature is complete only when:
- It works cleanly on mobile (narrow viewport) and desktop without horizontal overflow.
- Loading, empty, and error states are handled where relevant.
- All controls are keyboard-operable (`Tab`, `Enter`, `Space`, `Escape` where applicable) with visible focus rings.
- Reduced motion, sound-off default, and untimed mode are respected.
- Refreshing the browser preserves progress without corrupting crystals or streaks.
- Someone other than the author (`Reviews` column below) has tested it via Pull Request.

### 5. Complete Content Prompts (M1 — Day 2 Copy Pack)
- **Landing Headline:** *"Find your calm rhythm across five elemental islands."*
- **Landing Subcopy:** *"Explore mindful challenges, pause whenever you wish, and watch your inner sanctuary grow at your own pace."*
- **Landing Primary CTA:** *"Enter the World Map"*
- **World Intro:** *"Welcome to Panchabhoomi. Each island invites a gentle moment of focus, curiosity, or reflection—no timers required unless you choose them."*
- **Island Prompts:**
  - **Prithvi (Earth — Memory Garden):** *"Grow steady recall by noticing each bloom in order."*
  - **Agni (Fire — Logic Forge):** *"Shape clear thinking through calm, step-by-step patterns."*
  - **Jal (Water — Emotion Match):** *"Flow with everyday moments and notice the feeling beneath them."*
  - **Vayu (Air — Focus Finder):** *"Follow the breeze and spot gentle details without rushing."*
  - **Akash (Ether — Cosmic Shapes):** *"Align celestial forms and explore balance across open space."*
- **Shanti Sthal Prompts:**
  - **Zone Intro:** *"Take a quiet breath. You can pause, switch exercises, or return to the world at any moment."*
  - **Breathe with Lotus:** *"Follow the opening lotus—breathe in softly as it expands, and release slowly as it rests."*
  - **One-Minute Pause:** *"Sixty quiet seconds to step back. End this pause whenever you feel ready."*

---

## Core Design & Safety Rules

1. **Unified Game Contract (`types/index.ts`)**: Every mini-game under `games/` implements `GameProps`:
   ```ts
   type GameProps = {
     difficulty: 'easy' | 'medium' | 'hard';
     onComplete: (result: { score?: number; accuracy?: number; durationSeconds: number }) => void;
     onExit: () => void;
   };
   ```
2. **Safety & Wellbeing**:
   - No medical claims, clinical diagnosis, or overall "brain score".
   - Emotional check-ins and Shanti Sthal mindfulness remain **optional** and can be skipped/stopped anytime.
   - Verify every scripture reference; never invent quotes.
3. **Accessibility**:
   - Keyboard support, visible focus rings, scalable text, reduced motion support, sound **off** by default, and untimed mode option.
4. **Persistence**:
   - MVP runs in guest/local mode with Zustand `persist` (`store/useAppStore.ts`) so streaks, crystals, and settings survive refreshes.
   - Supabase auth & cloud save is P1 only (enable RLS, keep any service-role key server-side).

---

## Folder Ownership (`M1` – `M5`)

Edit your own folders freely. Ask the owner before changing theirs; tell the team before editing `types/` or `store/`.

| Member | Role | Owns | Reviews |
| --- | --- | --- | --- |
| **M1** | Coordinator & QA | `games/emotion-match`, `tests/`, `README.md` | M2 |
| **M2** | UI/UX & Experience | `app/page.tsx`, `app/shanti/`, `app/globals.css`, `components/ui/`, `components/shanti/`, `games/cosmic-shapes/`, `public/` | M3 |
| **M3** | Frontend & World | `app/layout.tsx`, `app/world/`, `app/island/`, `components/layout/`, `components/world/`, `games/focus-finder/`, `package.json` | M4 |
| **M4** | Game Framework & Guide | `app/play/`, `app/profile/`, `components/games/`, `components/krishna/`, `games/logic-forge/` | M5 |
| **M5** | Data & Progress | `app/dashboard/`, `components/dashboard/`, `store/`, `types/`, `lib/`, `games/memory-garden/` | M1 |

---

## Git & Branch Workflow

`main` stays deployable at all times. All work happens on short feature branches merged via Pull Request.

```bash
git switch main && git pull
git switch -c feat/your-task
# make small, working commits
git add <your-files>
git commit -m "feat: concise description"
git fetch origin && git merge origin/main   # resolve any conflicts before pushing
git push -u origin feat/your-task
# open a Pull Request -> assigned reviewer -> merge -> delete branch
```

### Naming Rules
- **Feature:** `feat/<name>` · Commit: `feat: add island nodes to world map`
- **Bug fix:** `fix/<name>` · Commit: `fix: award crystal only once`
- **Docs / setup:** `chore/<name>` · Commit: `chore: add setup steps to README`
- **Avoid `git push --force` on shared branches.**
