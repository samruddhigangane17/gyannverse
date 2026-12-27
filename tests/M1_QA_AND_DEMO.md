# M1 QA, Cultural Review & Demo Runbook (`T23`–`T26`)

## 1. Cultural, Religious & Wellbeing Wording Audit (`T23`)

### Current Status (Audited against `main` + `feat/m4-game-framework-and-guide`)
- [x] **Emotion Match (`games/emotion-match/scenarios.ts`)**: Passed — 8 scenarios verified free of medical/diagnostic claims or invented scripture quotes.
- [x] **Krishna Guide & Check-in (`origin/feat/m4-game-framework-and-guide`)**: Passed initial audit — `KrishnaGuide.tsx` uses original guidance only (no unverified scripture quotes), and `EmotionCheckIn.tsx` includes **Skip** and keeps check-in state unsaved in component state.
- [ ] **Shanti Sthal (`app/shanti/page.tsx`)**: Pending M2's `T19` implementation.
- [ ] **Asset License Log**: Verify every image, audio track, and font under `public/` once M2 populates visual/audio assets.

### Wording Rules Checklist
- Zero medical, therapeutic, or diagnostic claims (never claim to "treat", "cure", or "diagnose").
- No overall "brain score" or clinical rating language anywhere in UI or Dashboard.
- Emotional check-in explicitly shows a **Skip** button and notes that answers are not saved.
- Shanti Sthal exercises can be stopped immediately at any point.
- Verify every cultural or scripture reference against primary sources—never invent quotes.

### Asset License Log
| Asset Path | Type | Source / Author | License | Verified By |
| --- | --- | --- | --- | --- |
| `Geist` / `Geist_Mono` | Font | Google Fonts / Vercel (`next/font/google`) | OFL-1.1 | M1 |

---

## 2. Cross-Device & Accessibility QA (`T24`)

### Target Demo Matrix (Confirm before Day 7)
- **Desktop:** Chrome / Edge latest (`1280x800+`)
- **Mobile:** Chrome Android / Safari iOS (`375x812+`)

### Current Bug & Integration Tracker (Found during M1 Audit)
| ID | Route / Module | Severity | Finding | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| `BUG-01` | `app/dashboard/page.tsx#L12` | High | Sidebar links to `/shanti-sthal` (404) instead of `/shanti`. | M5 | Open |
| `BUG-02` | `app/dashboard/page.tsx#L51` | Medium | Renders a nested `<main>` inside `AppShell`'s `<main>` (duplicate landmark) and an unlabeled second `<nav>`. | M5 | Open |
| `BUG-03` | `games/memory-garden/MemoryGarden.tsx#L42` | High | Fails `npm run lint` (`react-hooks/set-state-in-effect`) and does not accept `GameProps` (`difficulty`, `onComplete`, `onExit`). | M5 | Open |
| `BUG-04` | `origin/feat/m4-game-framework-and-guide` | High | Branch predates PR #2 & PR #3; M4 must merge `origin/main` first and register `emotion-match` & `memory-garden` in `GameShell.tsx` (`GAME_MODULES`) without dropping M1/M5 files. | M4 | Open |

### Pre-Release QA Checklist (Run after `T11`–`T22` merge)
- [ ] **Landing → World → Island → Game:** CTA enters `/world`; all 5 islands route to the right game.
- [ ] **Game Lifecycle:** Every game starts, completes, replays, and exits cleanly via `GameProps`.
- [ ] **Crystal Idempotency:** Replaying a completed game does **not** increment total crystals a second time.
- [ ] **Refresh Persistence:** Reloading `/dashboard` or `/world` preserves crystals, sessions, streaks, and settings.
- [ ] **Keyboard Only:** `Tab` / `Shift+Tab` / `Enter` / `Space` operate all interactive controls with visible gold focus outlines.
- [ ] **Motion & Sound:** Sound defaults to `OFF`; enabling reduced motion suppresses spatial animations without hiding content.
- [ ] **Offline / No-Sound Resilience:** Core guest mode flows work without audio playback or backend calls.

---

## 3. Deployment & Live Demo Script (`T25`–`T26`)

### `T25` Vercel Release Steps (Once `T24` bugs are closed)
1. Connect `https://github.com/samruddhigangane17/gyannverse` in Vercel (framework preset: Next.js, default build command `npm run build`).
2. Leave Supabase env vars unset for P0 guest mode (or configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` only if P1 is enabled).
3. Verify the live Vercel URL on desktop + phone, including **Reset Demo Data** in `/profile`.

### `T26` Live Demo Script (2–3 Minutes, PDF p. 7 order)
1. **Before demo:** Reset demo data in `/profile` so crystals, streaks, and sessions start clean.
2. **Landing (`/`):** Show calm aesthetic and click **Enter the World Map** (0:00–0:20).
3. **World Map (`/world`):** Highlight the 5 Panchabhoomi islands + Kalpavriksha, and demonstrate skipping the optional emotional check-in (0:20–0:45).
4. **Island & Game (`/island/jal` → `/play/emotion-match`):** Launch *Emotion Match*, complete a round via keyboard/click, and show the single crystal reward (0:45–1:35).
5. **Krishna Guide:** Show gentle navigation/reflection guidance without unverified quotes (1:35–1:55).
6. **Shanti Sthal (`/shanti`):** Start *Breathe with Lotus* / *One-Minute Pause* and stop it immediately to show user control (1:55–2:15).
7. **Dashboard (`/dashboard`):** Refresh the browser to prove local persistence and show the updated crystal, session, and *First Step* badge (2:15–2:45).
