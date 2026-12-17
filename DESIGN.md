# SpeechGood UI/UX Design Guide ("Easy Voice")

> Complete visual & structural specification for SpeechGood: colors, fonts, spacing, components, positions, motion, copywriting, accessibility, and phased build order.
> Constraint: Change styling, layout, and UI navigation only; preserve Firebase logic, hooks, and data flow.

## 1. Design direction
- **Name:** Easy Voice
- **Feeling:** Calm like a good therapist's room, encouraging like a friend.
- **Five rules:**
  1. One main action per screen.
  2. Never rush the user (no red countdowns, no flashing timers, no "too slow").
  3. The voice line (`VoiceLine`) is the signature: flat when idle, breathing when ready, moving with the mic when recording, flat Leaf when saved.
  4. Color has a job: Iris = action; Marigold = streaks & rewards; Leaf = done; Rose = delete/error only.
  5. Hindi is a first-class script: same size, weight, and care as English (`Baloo 2` + `Mukta`, `line-height >= 1.3`, `lang="hi"`, no negative letter-spacing).
- **Remove while redesigning:** Background orbs inside the app, glassmorphism on content cards, animated gradient borders, cursor glow / magnetic buttons / 3D tilt on landing, inconsistent styles per page.

## 2. Color palette
- **Light Mode:** Page `#F7F5FC`, Surface `#FFFFFF`, Surface Soft `#EFEBFA`, Border `#E2DCF1`, Text `#241B3A`, Muted `#655C7D`, Primary Iris `#6246D9` (hover `#4F35BD`, soft `#E8E1FF`), Reward Marigold `#F5A623`, Success Leaf `#1D7A55` (soft `#DDF2E8`), Danger Rose `#C2364F`.
- **Dark Mode:** Page `#14101F`, Surface `#1E182E`, Surface Soft `#2A223E`, Border `#3A3052`, Text `#F1EDFA`, Muted `#B3A9C9`, Primary Iris `#6E52E5` (text `#A994FF`, soft `#33285C`), Reward Marigold `#FFBE4D`, Success Leaf `#5FCB9C` (soft `#173A2E`), Danger Rose `#FF8497`.
- **Module Icon Tiles:** Varnmala (`#6246D9` / `#E8E1FF`), Stories (`#A8520A` / `#FCEBD5`), Easy Onset (`#B12F72` / `#FBE1EE`), Breathing (`#0E7180` / `#D9F0F2`), Tongue Twisters (`#2D5FC4` / `#DFE9FB`), Mirror (`#1D7A55` / `#DDF2E8`).

## 3. Typography
- Headings: **Baloo 2** (600, 700)
- Body & UI: **Mukta** (400, 500, 600)
- No negative letter-spacing on Hindi text; no all-caps labels (sentence case); reading lines max `68ch`, `line-height: 1.9`.

## 4. Spacing, Radius & Shadows
- 4px grid; max widths: Dashboards `1120px`, Lists `1040px`, Focused Practice `720px`, Forms `440px`.
- Radii: Chips `999px`, Controls `14px`, Tiles `16px`, Cards `24px`, Modals/Sheets `28px`.
- Shadows: Rest `none` + 1px border; Raised `0 8px 24px -12px rgb(60 35 140 / 0.22)`; Floating `0 16px 48px -16px rgb(40 20 100 / 0.32)`.

## 5. Build Order
1. **Foundation:** Theme tokens, fonts, Button, Card, Input, Tabs, Chip, ProgressBar, Modal, Skeleton, EmptyState, VoiceLine
2. **Shell:** Sidebar (248px), Header (64px/56px), BottomNav (5 tabs) + More sheet, fix broken links
3. **Daily flow:** Home (8+4), Program (path + sticky panel), Day detail (720px single column)
4. **Practice:** Varnmala & Swar, Stories + fullscreen reader, Easy Onset, Breathing, Twisters, Mirror
5. **You:** Records, Analytics (+ 12-week heatmap), Learn, Profile (+ gamification)
6. **First impression:** Landing, Auth (split screen), Onboarding, Loading, Error
7. **Polish:** Motion, accessibility, remove legacy CSS & duplicate icons

