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
   - No medical claims, diagnosis, or overall "brain score".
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
