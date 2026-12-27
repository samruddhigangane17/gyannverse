# M1 QA, Cultural Review & Demo Runbook (`T23`–`T26`)

## 1. Cultural, Religious & Wellbeing Wording Checklist (`T23`)
Run before merging final copy across Krishna Guide (`M4`), Emotion Match (`M1`), and Shanti Sthal (`M2`):
- [ ] Zero medical, therapeutic, or diagnostic claims (e.g., never claim to "treat", "cure", or "diagnose" anxiety/ADHD/depression).
- [ ] No overall "brain score" or clinical rating language anywhere in UI or Dashboard.
- [ ] Emotional check-in explicitly shows a **Skip** button and notes that check-in answers are not saved.
- [ ] Shanti Sthal exercises can be stopped immediately at any point.
- [ ] Any cultural or scripture references (e.g., Bhagavad Gita / Panchabhoomi) are verified against real sources—no fabricated quotes.
- [ ] Asset License Log verified for every image, audio track, and font under `public/` before Day 6 freeze.

### Asset License Log
| Asset Path | Type | Source / Author | License | Verified By |
| --- | --- | --- | --- | --- |
| `Geist` / `Geist_Mono` | Font | Google Fonts / Vercel (`next/font/google`) | OFL-1.1 | M1 |

---

## 2. Cross-Device & Accessibility QA Checklist (`T24`)
Test on at least one narrow mobile viewport (`375x812`) and one desktop viewport (`1280x800`):
- [ ] **Landing → World → Island → Game:** CTA enters `/world`; all 5 islands route to the right game.
- [ ] **Game Lifecycle:** Every game starts, completes, replays, and exits cleanly via `GameProps`.
- [ ] **Crystal Idempotency:** Replaying a completed game does **not** increment total crystals a second time.
- [ ] **Refresh Persistence:** Reloading `/dashboard` or `/world` preserves crystals, sessions, streaks, and settings.
- [ ] **Keyboard Only:** `Tab` / `Shift+Tab` / `Enter` / `Space` operate all interactive controls with visible gold focus outlines.
- [ ] **Motion & Sound:** Sound defaults to `OFF`; enabling reduced motion suppresses spatial animations without hiding content.
- [ ] **Offline / No-Sound Resilience:** Core guest mode flows work without audio playback or backend calls.

### Bug Tracker Template
| ID | Route / Module | Severity | Steps to Reproduce | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| `BUG-01` | — | — | — | — | — |

---

## 3. Live Demo Script (2–3 Minutes, `T26`)
Demo sequence from PDF Page 7:
1. **Before demo:** Reset demo data in `/profile` so crystals, streaks, and sessions start clean.
2. **Landing (`/`):** Show calm aesthetic and click **Enter the World Map** (0:00–0:20).
3. **World Map (`/world`):** Highlight the 5 Panchabhoomi islands + Kalpavriksha, and demonstrate skipping the optional emotional check-in (0:20–0:45).
4. **Island & Game (`/island/jal` → `/play/emotion-match`):** Launch *Emotion Match*, complete a round via keyboard/click, and show the single crystal reward (0:45–1:35).
5. **Krishna Guide:** Show gentle navigation/reflection guidance without unverified quotes (1:35–1:55).
6. **Shanti Sthal (`/shanti`):** Start *Breathe with Lotus* / *One-Minute Pause* and stop it immediately to show user control (1:55–2:15).
7. **Dashboard (`/dashboard`):** Refresh the browser to prove local persistence and show the updated crystal, session, and *First Step* badge (2:15–2:45).
