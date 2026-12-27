# M1 QA, Cultural Review & Demo Runbook (`T23`–`T26`)

## 1. Cultural, Religious & Wellbeing Wording Audit (`T23`)

### Current Status (Audited on `main` @ `59c0eb3`)
- [x] **Emotion Match (`games/emotion-match/scenarios.ts`)**: Passed — 8 scenarios verified free of medical/diagnostic claims or invented scripture quotes.
- [x] **Logic Forge (`games/logic-forge/puzzles.ts`)**: Passed — 15 puzzles (5 per tier) verified neutral, non-clinical, and free of diagnostic framing.
- [x] **Krishna Guide & Check-in (`components/krishna/`)**: Passed — `KrishnaGuide.tsx` uses original guidance only (no unverified scripture quotes); `EmotionCheckIn.tsx` includes **Skip** and keeps check-in state unsaved in component state.
- [x] **Profile (`app/profile/page.tsx`) & Landing (`app/page.tsx`)**: Passed — Sound defaults to `OFF`; non-diagnostic wording; no "brain score".
- [ ] **Shanti Sthal (`app/shanti/page.tsx`)**: Pending M2's `T19` implementation.
- [ ] **Audio / Remaining Visual Assets**: Verify licence once M2/M5 merge assets (e.g., `public/audio/memory-garden.mp3` on `origin/feat/member-5-data-progress` and `public/images/yukti-hero.webp` on `main`).

### Asset License Log
| Asset Path | Type | Source / Author | License | Verified By |
| --- | --- | --- | --- | --- |
| `Geist`, `Geist_Mono`, `Cinzel` | Fonts | Google Fonts (`next/font/google`) | OFL-1.1 | M1 |
| `public/images/yukti-hero.webp` | Hero Illustration | Added in PR #5 (`feat/yukti-visual-theme`) | Pending M2 source confirmation | M1 (flagged) |

---

## 2. M1 PR Review Notes (Assigned Reviewer for M2)

### Review of `origin/feat/landing-page` (`ec812fa`)
1. **Stale base / merge conflicts:** Branch is based on `5affbb2` and overwrites `app/page.tsx` and deletes `GameShell`, `LogicForge`, `yukti-hero.webp`, and `tests/store.test.ts` if merged without pulling `origin/main` first. **Action for M2:** `git fetch origin && git merge origin/main` before opening PR, and coordinate with the team on whether `yukti-hero.webp` (PR #5) or the canvas islands should be combined on `/`.
2. **Reduced-motion CPU loop:** `Island` canvas runs `requestAnimationFrame(draw)` continuously even when `prefers-reduced-motion: reduce` is active (`t = still ? 0 : ...`). **Action for M2:** Draw once and return early when `still` is true instead of scheduling `requestAnimationFrame`.

---

## 3. Cross-Device & Accessibility QA (`T24`)

### Target Demo Matrix
- **Desktop:** Chrome / Edge latest (`1280×800+`)
- **Mobile:** Chrome Android / Safari iOS (`375×812+`)

### Live Browser QA Results (Run on `main` @ `59c0eb3` on `http://localhost:3000`)
- [x] **Landing (`/`) at `1280×800` & `375×812`:** Loads HTTP 200, `yukti-hero.webp` renders cleanly, zero console errors, zero horizontal overflow on mobile. *(Minor note: CTA buttons sit slightly below the 800px fold on `1280×800`.)*
- [x] **World → Island → Emotion Match (`/world` → `/island/jal` → `/play/emotion-match`):** Full flow works; Krishna Guide + skippable Emotion Check-In + all 4 Easy rounds complete (`Score: 100`, `Accuracy: 100%`), awards crystal once (`"You earned an island crystal."`), `"Play again"` resets cleanly, zero console errors, zero mobile overflow at `375×812`.
- [x] **Logic Forge (`/play/logic-forge`) & Profile (`/profile`):** Logic Forge mounts in `GameShell` cleanly; Profile defaults (`Sound`, `Reduce motion`, `Untimed mode`) start unchecked (`false`); 2-step **Reset demo data** clears crystals, streak, and sessions back to `0`.
- [x] **Refresh Persistence (`/dashboard`):** Earned crystal (`1`), streak (`1 days`), and session persist across full browser reload.
- [ ] **Remaining routes pending teammate PRs:** `Shanti Sthal` (`T19`), `Cosmic Shapes` (`T15`), `Focus Finder` (`T14`), `Kalpavriksha growth` (`T21`).

### Bug & Integration Tracker
| ID | Route / Module | Severity | Finding | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| `BUG-01` | `app/dashboard/page.tsx#L12` | High | Sidebar links to `/shanti-sthal` (404) instead of `/shanti`. | M5 | Open |
| `BUG-02` | `app/dashboard/page.tsx#L51` | Medium | Renders a nested `<main>` inside `AppShell`'s `<main>` (duplicate landmark) and an unlabeled second `<nav>`. | M5 | Open |
| `BUG-03` | `games/memory-garden/MemoryGarden.tsx#L42` | High | Fails `npm run lint` (`react-hooks/set-state-in-effect`) and does not accept `GameProps` (`difficulty`, `onComplete`, `onExit`). | M5 | Open |
| `BUG-04` | `origin/feat/m4-game-framework-and-guide` | High | Merge `origin/main` and register `emotion-match` in `GameShell.tsx`. | M4 | **Closed** (PR #1) |
| `BUG-05` | `app/dashboard/page.tsx#L44-L46` | High | React hydration mismatch error when `localStorage` has `crystals > 0` (needs `useHydrated()` guard like `GameShell`/`ProfilePage`). | M5 | Open |
| `BUG-06` | `app/dashboard/page.tsx` | Low | Leftover `"Gyannverse"` brand strings conflict with `"Yukti"` branding on `main`. | M5 | Open |
| `BUG-07` | `app/page.tsx` (`1280×800`) | Low | Primary CTA buttons sit just below the 800px desktop fold due to hero image max width/height. | M2 | Open |

---

## 4. Deployment & Live Demo Script (`T25`–`T26`)

### `T25` Vercel Release Steps (Once `BUG-01`–`BUG-07` & `T14`/`T15`/`T19`/`T21` land)
1. Connect `https://github.com/samruddhigangane17/gyannverse` in Vercel (framework preset: Next.js, default build command `npm run build`).
2. Leave Supabase env vars unset for P0 guest mode (or configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` only if P1 is enabled).
3. Verify the live Vercel URL on desktop + phone, including **Reset Demo Data** in `/profile`.

### `T26` Live Demo Script (2–3 Minutes, PDF p. 7 order)
1. **Before demo:** Reset demo data in `/profile` so crystals, streaks, and sessions start clean.
2. **Landing (`/`):** Show calm Yukti sanctuary and click **Enter the World Map** (0:00–0:20).
3. **World Map (`/world`):** Highlight the 5 Panchabhoomi islands + Kalpavriksha, and demonstrate skipping the optional emotional check-in (0:20–0:45).
4. **Island & Game (`/island/jal` → `/play/emotion-match`):** Launch *Emotion Match*, complete a round via keyboard/click, and show the single crystal reward (0:45–1:35).
5. **Krishna Guide:** Show gentle navigation/reflection guidance without unverified quotes (1:35–1:55).
6. **Shanti Sthal (`/shanti`):** Start *Breathe with Lotus* / *One-Minute Pause* and stop it immediately to show user control (1:55–2:15).
7. **Dashboard (`/dashboard`):** Refresh the browser to prove local persistence and show the updated crystal, session, and *First Step* badge (2:15–2:45).
