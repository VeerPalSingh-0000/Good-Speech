# SpeechGood — Complete Website UI/UX, Pages & Buttons Blueprint

> **Purpose of this document:** A complete, code-verified inventory of **SpeechGood** (`package.json` name: `speechok`) covering its tech stack, design system, navigation architecture, every page/view/modal, every button and interactive control, plus identified UI/UX bugs, inconsistencies, and improvement opportunities. Designed to be handed directly to Claude (or any designer/engineer) to plan and implement UI/UX upgrades.

---

## 1. Product Overview & Tech Stack

**SpeechGood** is an interactive Hindi & English speech therapy and fluency companion web app (PWA-enabled) focused on stammering/stuttering management, prolonged phonation, easy onset, paced breathing, articulation, guided reading (text + PDF with KrutiDev-to-Unicode conversion), mirror practice, and progress tracking.

### Core Stack (`package.json`, `vite.config.js`, `index.html`)
- **Framework:** React `19.1.0` + Vite `7.0.4` + `vite-plugin-pwa` `1.2.0`
- **Routing:** `react-router-dom` `7.7.0` (`BrowserRouter` in `src/main.jsx`, `<Routes>` in `src/Hindi.jsx`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` `4.1.11`) + `src/index.css` + `tailwind.config.cjs`
- **Animations:** `framer-motion` `12.23.9` + `canvas-confetti` `1.9.4`
- **Icons:**
  - `react-icons` (`fa` — `FaPlay`, `FaPause`, `FaStop`, etc.)
  - `lucide-react` (`Sun`, `Moon`, `LogOut`, `Menu`, `X`, `ChevronDown`)
  - `@fortawesome/fontawesome-free` `6.7.2` (imported in `src/index.css` **and** loaded via CDN in `index.html`)
- **Data Viz & Utilities:** `recharts` `3.8.0`, `react-pdf` `10.3.0` + `pdfjs-dist` `4.4.168`, `html2canvas` `1.4.1`, `react-hot-toast` `2.5.2`, `@anthro-ai/krutidev-unicode` `0.1.0`
- **Backend / Storage:** Firebase `12.0.0` (Auth + Firestore + Storage) + Google Drive OAuth upload (`drive.file` scope)
- **Browser APIs Used:** Web Audio API (`AudioContext` + `AnalyserNode`), `MediaRecorder` (audio & video), Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), `window.speechSynthesis` (TTS), Notification API, `localStorage` & `sessionStorage`

---

## 2. Design System, Typography & Theme Tokens

### Typography (`index.html`, `src/index.css`, `tailwind.config.cjs`)
- **Body Font:** `'Inter', sans-serif` (`--font-body`)
- **Display / Headings Font:** `'Nunito', sans-serif` (`--font-display`, bold/black weight, `-0.02em` letter-spacing)
- **Hindi / Devanagari Font:** `'Noto Sans Devanagari', sans-serif` (loaded via Google Fonts in `index.html`)

### Color & Surface Tokens
- **Defined in `src/index.css`:**
  - Primary Purple scale: `--color-primary-50` (`#f5f3ff`) through `--color-primary-900` (`#4c1d95`), main `#8b5cf6` / `#7c3aed`
  - Accents: Cyan (`#06b6d4`), Pink (`#ec4899`), Emerald (`#10b981`), Amber (`#f59e0b`), Rose (`#f43f5e`)
  - Glassmorphism: `--glass-bg`, `--glass-bg-light`, `--glass-border`, `--glass-blur: 20px`
  - Glow shadows: `--shadow-glow-purple`, `--shadow-glow-pink`, `--shadow-glow-cyan`
- **Defined in `tailwind.config.cjs`:** `primary` (`hsl(262, 83%, 58%)`), `secondary` (`hsl(330, 80%, 60%)`), `accent` (`hsl(45, 100%, 60%)`), `success` (`hsl(152, 69%, 45%)`), `surface` (`hsl(222, 47%, 11%)`).
  - *Note:* Most views do not reference these semantic tokens and instead hardcode Tailwind utility scales (`purple-*`, `indigo-*`, `sky-*`, `slate-*`, `teal-*`).

### Custom CSS Utility Classes (`src/index.css`)
- `.bg-gradient-animated` / `.border-gradient-animated` — shifting multi-stop gradient animations
- `.glass`, `.glass-card` — frosted glass surfaces with hover lift (`-4px`) & purple glow
- `.btn-premium` — gradient sheen sweep button
- `.btn-gamified` — Duolingo-style tactile push button (`translateY(4px)` + collapses bottom border on `:active`)
- `.orb`, `.orb-purple`, `.orb-pink`, `.orb-cyan`, `.orb-amber` — blurred background glow orbs
- `.text-gradient-primary`, `.text-gradient-accent`, `.text-gradient-warm`
- `.card-hover-lift`, `.card-hover-glow`
- Global custom scrollbar (`8px`/`10px` purple-to-indigo thumb)
- `@media (prefers-reduced-motion: reduce)` support

### Dark Mode (`src/hooks/useTheme.js`)
- Uses Tailwind v4 class variant: `@custom-variant dark (&:where(.dark, .dark *));`
- Persists `'light' | 'dark'` in `localStorage` under key `speechgood-theme` (falls back to `prefers-color-scheme: dark`).
- Base app background in `src/Hindi.jsx`: `bg-slate-50 dark:bg-[#0f172a] text-slate-800 dark:text-slate-200`.

### Toast Notifications (`src/Hindi.jsx`)
- `react-hot-toast` `<Toaster position="bottom-center" />` with dark slate pill styling (`#1e293b` bg, `#f1f5f9` text, `12px` radius, `2000ms` duration).

---

## 3. Global App Entry, Shell & Navigation Map

### Entry & Auth Gate (`src/main.jsx` -> `src/App.jsx`)
1. `ErrorBoundary` wraps the entire app. On runtime error, shows a centered card with **Refresh Page** (`window.location.reload()`) and **Go Home** (`window.location.href = '/'`) buttons.
2. `LoadingScreen` (`src/components/ui/LoadingScreen.jsx`): Shown while Firebase auth resolves **and** for a minimum `1200ms` timer (`minLoadingDone`), plus as `<Suspense>` fallback. Renders a dark `#0a0a0a` screen with a teal spinner, `"SPEECHOK"` label, and 3 pulsing dots.
3. **If unauthenticated:** Renders `<AuthPage />` (`Landing` <-> `AuthScreen`).
4. **If authenticated:** Renders `<Hindi />`, which fetches Firestore records & settings (`useHindiRecords`).
   - If `userSettings && !userSettings.hasCompletedOnboarding`, renders `<OnboardingView />` as a fullscreen (`fixed inset-0 z-50`) wizard over the shell.

### Authenticated Layout Shell (`src/Hindi.jsx`)
- **Desktop (`lg:` and up):** Sticky left `<Sidebar />` (`w-64`, `h-screen`) + right content column (`<Header />`, `<main className="max-w-7xl ... pb-24 lg:pb-8">`, `<Footer />`).
- **Mobile / Tablet (`< lg`):** No sidebar; top sticky `<Header />` + `<main>` + `<Footer />` + fixed `<BottomNav />` (`h-16` + safe-area bottom inset).

### Navigation Components & Every Nav Button

| Component | Visibility | Items / Buttons & Actions |
|---|---|---|
| **Sidebar** (`src/components/Sidebar.jsx`) | `hidden lg:flex` | **Brand block:** SpeechGood + "Therapy" (non-clickable).<br>**Main (`ESSENTIAL_KEYS`):** `Home` (`/`), `Program` (`/program`), `Varnmala & Swar` (`/varnmala`), `Stories` (`/stories`).<br>**More Features (collapsible accordion):** Toggle button (`isMoreOpen`) -> reveals `Easy Onset` (`/easy-onset`), `Breathing` (`/breathing`), `Twisters` (`/twisters`), `My Records` (`/records`), `Learn` (`/learn`).<br>**Bottom Status Widget:** Green pulsing dot + `"Ready to Practice"`. |
| **Header** (`src/components/Header.jsx`) | Always sticky top (`z-40`) | **Mobile Logo Button (`lg:hidden`):** Speech-bubble icon -> navigates to `/` (`home`).<br>**Theme Toggle:** `<DarkModeToggle />` (`aria-label="Toggle Dark Mode"`) -> switches light/dark.<br>**Profile Pill (`hidden sm:block`):** Avatar + username + chevron -> opens dropdown with:<br>  • **My Profile** -> `/profile`<br>  • **Analytics & Stats** -> `/history`<br>  • **Sign Out** -> `onLogout()`<br>**Mobile Menu Button (`lg:hidden`):** Hamburger / `X` icon -> opens top-right popover containing:<br>  • User avatar, name, email (`xl:hidden`, non-clickable)<br>  • **`navItems.slice(5)`** ONLY: `Breathing`, `Twisters`, `My Records`, `Learn`<br>  • **Sign Out** button (`xl:hidden`) |
| **BottomNav** (`src/components/BottomNav.jsx`) | `lg:hidden` fixed bottom (`z-50`) | 4 tabs with spring-animated `layoutId` pill:<br>  1. `Home` (`/`)<br>  2. `Program` (`/program`)<br>  3. `Varnmala & Swar` (`/varnmala`)<br>  4. `Stories` (`/stories`) |
| **Footer** (`src/components/Footer.jsx`) | Always at bottom of column | Brand logo + copyright (`© {year} Built with passion and technology.`) + **GitHub** external icon link (`https://github.com/VeerPalSingh-0000`). |

### Complete Route Map (`src/Hindi.jsx`)

| Path | Component | In Sidebar? | In BottomNav? | In Mobile Menu? | In Profile Menu? |
|---|---|---|---|---|---|
| `/` | `HomeView` | Yes | Yes | No | No |
| `/program` | `ProgramView` | Yes | Yes | No | No |
| `/program/day/:dayNumber` | `DayDetailView` | Via Program | Via Program | No | No |
| `/varnmala` | `VarnmalaView` | Yes | Yes | No | No |
| `/stories` | `StoriesView` | Yes | Yes | No | No |
| `/easy-onset` | `EasyOnsetView` | Yes ("More") | No | **NO (skipped by `.slice(5)`)** | No |
| `/breathing` | `BreathingView` | Yes ("More") | No | Yes | No |
| `/twisters` | `TongueTwistersView` | Yes ("More") | No | Yes | No |
| `/mirror` | `MirrorView` | **NO** | **NO** | **NO** | **NO** |
| `/records` | `RecordsView` | Yes ("More") | No | Yes | No |
| `/history` | `HistoryView` | **NO** | **NO** | **NO** | Yes (Desktop/Tablet only) |
| `/learn` | `EducationView` | Yes ("More") | No | Yes | No |
| `/profile` | `ProfileView` | **NO** | **NO** | **NO** | Yes (Desktop/Tablet only) |
| `*` | Redirects to `/` | — | — | — | — |

---

## 4. Exhaustive Page, View & Button Inventory

### 4.1 Public / Pre-Auth Pages

#### 1. Landing Page (`src/pages/Landing.jsx`, orchestrated by `src/pages/AuthPage.jsx`)
- **Visual Style:** Light-only (`bg-slate-50`), indigo/violet blurred background orbs, cursor-following radial gradient glow (`hidden md:block`), `MagneticButton` (cursor-attracted motion button), `TiltCard` (3D mouse-tilt cards).
- **Sections & Buttons:**
  - **Fixed Top Nav:**
    - Brand logo (`SpeechGood` + mic icon, hover rotate `180deg`, non-navigating)
    - **Log in** button (`hidden sm:block`) -> switches `AuthPage` to `'login'`
    - **Get Started** (`MagneticButton`) -> switches `AuthPage` to `'signup'`
  - **Hero Section:**
    - Pill badge: `"Introducing SpeechGood 2.0"`
    - Animated word-by-word H1: `"Discover Your Super Voice."`
    - **Start Practicing Free** (`MagneticButton`) -> switches to `AuthScreen`
    - **Learn More** button -> smooth scrolls to Features section (`howItWorksRef`)
  - **Features Section ("A Complete Therapy Toolkit"):**
    - 3 static `TiltCard`s: *Real-time Feedback*, *Guided Reading*, *Progress Analytics*
  - **FAQ Section ("Common Questions"):**
    - 3 accordion toggle buttons (`openFaq` state)
  - **Final CTA Banner:** Dark `bg-slate-900` rounded-3xl card with **Get Started for Free** (`MagneticButton`)
  - **Footer:** `© {year} SpeechGood. All rights reserved.`

#### 2. Auth Screen (`src/pages/AuthScreen.jsx`)
- **Visual Style:** Light-only glassmorphic card (`max-w-md`) over animated indigo/violet background orbs.
- **Unified 2-Step Auth Flow:**
  - *Note:* `AuthPage` passes `initialMode` (`'login' | 'signup'`), but `AuthScreen` ignores it and always starts at Step 1 (`"Welcome"`), attempting `signInWithEmailAndPassword` first; if Firebase throws `auth/invalid-credential` or `auth/user-not-found`, it advances to Step 2 (`"Create an account"`).
- **Buttons & Inputs:**
  - **Close (`FaTimes`)** button (top-right) -> `onBack` (returns to `Landing`)
  - **Back Arrow (`FaArrowLeft`)** button (top-left, visible when `step > 1`) -> returns to Step 1
  - **Step 1:**
    - **Continue with Google** button -> `signInWithPopup`
    - `Email address` input (`name="email"`)
    - `Password` input (`name="password"`) + **Show/Hide Password** eye toggle button
    - **Continue** submit button (shows inline SVG spinner while `loading`)
  - **Step 2:**
    - `First Name` + `Last Name` inputs
    - **Create Account** submit button -> creates Firebase Auth user, updates `displayName`, writes `users/{uid}` doc in Firestore

---

### 4.2 Onboarding & Core Dashboard

#### 3. Onboarding Modal (`src/components/views/OnboardingView.jsx`)
- **Trigger:** Shown fullscreen (`fixed inset-0 z-50`) whenever `!userSettings.hasCompletedOnboarding`.
- **Progress Header:** 4-segment progress bar + **Skip** button (top-right, immediately saves current defaults & sets `hasCompletedOnboarding: true`).
- **4 Steps & Controls:**
  - **Step 1 (Welcome):** **Get Started** button -> Step 2
  - **Step 2 (Language Preference):** 2 selectable cards: **Hindi** / **English**
  - **Step 3 (Goals - Multi-select):** 4 toggleable goal cards (`Reduce Stuttering`, `Improve Pronunciation`, `Build Speaking Confidence`, `Better Breath Control`)
  - **Step 4 (Daily Practice Time):** Range slider (`5` to `60` min, step `5`)
- **Bottom Footer Bar:** **Back** button (`step > 1`), **Continue** button (`step 2–3`), **Finish Setup** green button (`step 4`).

#### 4. Home Dashboard (`src/components/views/HomeView.jsx`, Route `/`)
- **Header:** Time-of-day greeting (`Good Morning/Afternoon/Evening/Night, {firstName}`) + animated bouncing flame **Day Streak** badge (`{stats.streak} Day Streak`).
- **Hero CTA Card ("Speech Mastery Program"):**
  - Clickable `<motion.div>` -> `setCurrentView('program')`.
  - Displays current Phase badge, `Day {prog.currentDay} Progress`, percentage completed bar, and arrow icon badge.
- **Quick Practice Modules (2x2 Grid of `<button>`s):**
  1. **Easy Onset Studio** (`id: 'easy-onset'`, badge: `Popular`) -> `/easy-onset` ✅
  2. **Stories Reader** (`id: 'stories'`, badge: `Interactive`) -> `/stories` ✅
  3. **Paced Breathing** (`id: 'breathing'`, badge: `Therapy`) -> `/breathing` ✅
  4. **Articulation Practice** (`id: 'tongue-twisters'`, badge: `Clarity`) -> **BROKEN LINK** (navigates to `/tongue-twisters`, actual route is `/twisters`) ❌
- **Recovery Timeline Card ("100-Day Commitment Rule 🎯"):**
  - Clickable `<motion.div>` -> `setCurrentView('education')` -> **BROKEN LINK** (navigates to `/education`, actual route is `/learn`) ❌
  - Displays 3 milestone boxes: `100 Days (Habit Formation)`, `6 Months (Fluency Skills)`, `1 Year+ (Speech Mastery)`.

---

### 4.3 Structured 30+ Day Program

#### 5. Program Dashboard (`src/components/views/ProgramView.jsx`, Route `/program`)
- **Hero Header (`bg-slate-900`):** Phase badge, `"Speech Improvement Program"` title, `Current Day` & `completed` pills, and an animated SVG circular ring showing `overallProgress%`.
- **Primary CTA Button:** **Start Day {currentDay} Practice** (full-width gradient button, sets `startDate` if unset and navigates to `/program/day/{currentDay}`).
- **Phase Switcher:** Horizontal scrollable pill tabs (`Phase 1: ...`, `Phase 2: ...`, etc.).
- **Week Selector:** Color-coded segmented tabs (`emerald`, `blue`, `purple`, `rose`) switching between weeks in the selected phase, plus a Week Info Card showing week title, goal, and `🎯 Rule`.
- **Day Grid (`2–5` columns):** `DayCard` buttons for each day in the active week:
  - Completed: green checkmark
  - Current: pulsing colored dot + `"Start Practice"` label + ring highlight
  - Locked (`day > currentDay`): `disabled`, `opacity-50`, lock icon
- **Lower Informational Sections:** Next Milestone card, Daily Golden Habits (3 cards), Final Principle quote banner, Expected Phase 1 Milestones checklist, Long-Term Recovery Timeline (`RECOVERY_TIMELINE` 4-card dark block).

#### 6. Day Detail Practice View (`src/components/views/DayDetailView.jsx`, Route `/program/day/:dayNumber`)
- **Top Bar:** `<BackButton />` (returns to `/program` preserving `phaseId` in router state) + Week/Day title.
- **Day Overview Gradient Card:** Total minutes, `{completed}/{total} done`, animated progress bar, week rule.
- **Day Complete Celebration Banner (when `dayCompleted`):** Fires `canvas-confetti` + shows **Next Day (Day {dayNum + 1})** button and **📋 Program Overview** button.
- **Activities Accordion List (`ActivityCard`s):**
  - Header button expands/collapses the card (auto-expands next uncompleted activity upon completion).
  - Expanded body shows: Bilingual instructions (English + Hindi italic), Practice Sentences (if any), Speaking Prompt (if any), Target WPM badge (if any).
  - **Embedded `<ActivityTimer />` (`src/components/ui/ActivityTimer.jsx`):**
    - Circular SVG countdown ring persisted in `sessionStorage` (`timer-{id}-*`).
    - Buttons: **Play**, **Pause**, **Reset**, **Mark as done (`✓`)**; when finished, shows **Redo Task / Restart** button (triggers `onUndo`).
  - **Open in App** button (shown when `activity.linkedView && !isCompleted`, navigates to `/breathing`, `/varnmala`, `/easy-onset`, `/stories`, or `/mirror`).
- **Golden Habit Reminder Box** + **Bottom Pagination:** **← Day {N-1}**, **📋 Program Overview**, **Day {N+1} →** (disabled if locked).

---

### 4.4 Practice Modules

#### 7. Varnmala & Swar (`src/components/views/VarnmalaView.jsx` & `ExercisesView.jsx`, Route `/varnmala`)
- **Top Controls:** `<BackButton />` (when standalone) + Title + 2-tab pill switcher:
  - **Tab 1: `Swar Practice`** -> renders `<ExercisesView embedded={true} />`
  - **Tab 2: `Varnmala`** -> Alphabet recitation mode

- **Inside `Swar Practice` (`ExercisesView.jsx`):**
  - Segmented toggle: **Vowels (Swar)** (`आ, ई, ऊ`) vs **Consonants** (`क, ख, ग, घ, त, थ, द, ध`).
  - 3-column grid of `SoundPracticeCard`s. Each card shows:
    - Large gradient Devanagari letter, sessions count pill, best time pill, SVG circular progress ring (updated via `requestAnimationFrame` on DOM refs for zero re-render overhead).
    - 3 icon buttons: **Start (`FaPlay`)**, **Pause (`FaPause`)** (stops timer without saving), **Save (`FaSave`)** (stops timer & saves record to Firestore, showing toast).
  - Bottom Pro Tip card.

- **Inside `Varnmala` Tab (`VarnmalaView.jsx`):**
  - Timer Card: `TimerRing` SVG (`00:00.00` decisecond precision) + 3 icon buttons:
    - **Play (`FaPlay`)**: Resets transcript, starts `hi-IN` Web Speech Recognition (`useSpeechRecognition`), starts `varnmalaTimer`, and sets `showVarnmala = true` to reveal the alphabet chart.
    - **Pause (`FaPause`)**: Stops listening & pauses timer.
    - **Save (`FaSave`)**: Stops listening & saves Varnmala record with quality rating (`calculateQuality`) to Firestore.
  - **Varnmala Interactive Chart (`VarnmalaDisplay`):** Visible only after Play has been pressed (`showVarnmala`). Displays `Swar (13)`, `Vyanjan (33)`, and `Sanyukt Akshar (3)` as `LetterCard`s. Cards automatically turn emerald green with a checkmark when `fullTranscript` includes that character.
    - *Note:* `LetterCard` has `cursor-pointer` and `tabIndex={0}` but has **no `onClick` handler** (tapping a letter does not speak or highlight it).

#### 8. Stories Library & Reader (`src/components/views/StoriesView.jsx`, Route `/stories`)
- **Top Section:** `<BackButton />`, Hero Header (`"Your Story Library"`).
- **`StoryTimer` Card (`stories/StoryTimer.jsx`):**
  - Large monospace timer (`formatTime`), active pulsing badge, `<AudioVisualizer />` live waveform canvas while recording (or HTML5 `<audio controls>` playback after stopping).
  - 4 `AnimatedButton`s: **Start / Resume**, **Pause**, **Reset**, **Record** (disabled if `time === 0 || !currentStory`; saves record to Firestore + uploads audio blob to Google Drive with toast feedback).
  - Info banner below timer: `"Your audio will be saved in the Records section after you tap Record."`
- **`StoryFilters` (`stories/StoryFilters.jsx`):**
  - Search input + Clear (`X`) button
  - Category filter pills (`All Categories` + dynamic categories with counts)
  - Difficulty filter pills (`All Levels`, `Easy`, `Medium`, `Hard`)
- **Browse Header & Grid:**
  - **← Back** button (when inside a category) + **All / Bookmarked** toggle pills.
  - Default view (`filter === 'all' && !selectedCategory`): Grid of `CategoryCard`s (`Harry Potter`, `Hindi Classics`, `Classic Literature`, `Speech Therapy Standard`, etc.).
  - Filtered/Category view: Grid of `StoryCard`s showing title, difficulty pill, category pill, author pill, preview excerpt, word count, duration, and **Bookmark toggle** icon button (`stopPropagation`).
  - Empty bookmarked state: Sleepy `<Mascot />` + `"No Bookmarked Stories"`.
- **Random 15-Minute Stories (`stories/LanguageSelector.jsx`):**
  - 2 large gradient cards: **🇺🇸 English** (`en`) and **🇮🇳 हिंदी (Hindi)** (`hi`) with loading spinner overlay and error retry button (`Try Another Language`).
- **⚠️ Duplicate Rendering Bug in `StoriesView.jsx`:** When a story is open (`currentStory && showStory`), `StoriesView` renders `<StoryDisplayModal />` inside Section 1 **and** renders Section 2 with a duplicate `<StoryTimer />` and a second `<StoryDisplayModal />`.

#### 9. Story Display Modal (`src/components/views/stories/StoryDisplayModal.jsx`)
- **Layout:** Fullscreen overlay (`fixed inset-0 z-[100]`) with sticky top bar, flexible content body (split-screen on `lg:` for PDF + Guided Reading, or full-width text), and 2-row sticky bottom control bar.
- **Top Sticky Header Buttons:**
  - **Show PDF / Hide PDF** toggle button (for PDF stories; auto-enables guided reading when hiding PDF)
  - Difficulty badge + live reading timer pill (`⏱️ mm:ss`)
  - **Bookmark Story** button (`FaBookmark` / `FaRegBookmark`)
  - **Next (`⏭️ Next`)** button -> advances to next story or fetches another random story
  - **Close (`X`)** button -> `onClose`
- **Main Content Area:**
  - **PDF Stories (`story.pdfUrl`):** Renders `react-pdf` `<Document>/<Page>`, extracts text per page, auto-detects & converts KrutiDev font text to Unicode (`kru2uni`), and shows a floating bottom pill toolbar (`opacity-40 hover:opacity-100`) with:
    - Mobile menu button (`sm:hidden`, toggles `showMobileBookmarks`, though no drawer UI is implemented)
    - **Previous Page** button, **Page Number `<input>`**, **Next Page** button
  - **Guided Reading / Text Panel:**
    - Auto-saves & auto-resumes reading position (`good_speech_story_progress` in `localStorage`) with a dismissible `"Auto-resumed"` banner (`✕` button).
    - Every word is rendered as `<SmoothWord />` — clicking any word jumps `activeWordIndex` to that word and starts guided reading.
    - When `Practice Reading aloud` is active, switches to `compareToTarget()` green word-match highlighting.
- **Bottom Footer Bar 1 (Guided Reading & Speed):**
  - **-5 WPM (`FaMinus`)**, **Speed Slider (`20–150` WPM)**, **+5 WPM (`FaPlus`)**, WPM display pill (default WPM scales from `40` to `100` based on `currentDay`).
  - Mini Timer box: **Play/Pause** toggle + **Reset** timer button.
  - **Start Guide / Stop Guide** button (disabled with `"Text Not Available"` if PDF text hasn't loaded).
  - **Reset** button (appears when `activeWordIndex > -1`).
- **Bottom Footer Bar 2 (Standard Actions):**
  - **Practice Reading aloud / Stop Reading** button (only on non-PDF stories when Web Speech API is supported).
  - **Close** primary purple button.

#### 10. Easy Onset Studio (`src/components/views/EasyOnsetView.jsx`, Route `/easy-onset`)
- **3 Internal Screens (`setup` | `practice` | `complete`):**
  - **Screen 1 (`setup`):** `<BackButton />`, purple/indigo Hero Banner, 2 Level cards: **Single Words** (`💬`) and **Sentences** (`🏆`) — clicking starts the session immediately.
  - **Screen 2 (`practice` — Infinite Deck):**
    - Top bar: **Exit** button (back to `setup`), **Finish** trophy button (goes to `complete`), Stopwatch pill (`mm:ss`), Card counter pill.
    - Practice card: Level badge, **🇬🇧 EN / 🇮🇳 HI** language switcher pills, **Listen (`FaVolumeUp`)** TTS button (speaks full item at `0.75` rate).
    - Interactive Word Tiles: Displays each word (`w.text`) and stretched onset subtext (`w.stretched`); clicking any word tile highlights it and speaks `w.stretched`.
    - Translation text & clinical hint pill.
    - Footer buttons: **Prev** (disabled at index `0`) and **Next** (appends procedural items via `generateRandomProceduralItem` when reaching deck end).
  - **Screen 3 (`complete`):** Trophy celebration card with `Cards Practiced` & `Time Elapsed` stats, **Practice Again** button, **Change Level** button.
  - *Note:* `breathPhase` timer runs in `useEffect` and `isRecording`/`audioUrl`/`saveToFirebase` are declared, but none of them are rendered or wired to UI controls yet.

#### 11. Breathing Exercises (`src/components/views/BreathingView.jsx`, Route `/breathing`)
- **Header:** `<BackButton />`, `"Relaxation"` pill, title & subtitle.
- **Technique Selector Tabs:** **4-7-8 Relax** (`4s-7s-8s`), **Box Breathing** (`4s-4s-4s-4s`), **Belly Breathing** (`4s-6s`). Switching tabs stops active session.
- **Breathing Circle:** CSS-animated scaling circle (`scale: 1` <-> `1.25` synced to phase duration) showing Phase Name (`Inhale`/`Hold`/`Exhale`), countdown integer (`Math.ceil(timeLeft)`), and instruction text.
- **Primary Button:** Single gamified `.btn-gamified` **Start / Stop** button.

#### 12. Tongue Twisters (`src/components/views/TongueTwistersView.jsx`, Route `/twisters`)
- **Visual Note:** Hardcoded dark palette (`bg-slate-900/95`, `text-white`) even when global app is in Light Mode.
- **Top Bar:** `<BackButton />` + `"5 Mins / Day Agility Practice"` pill.
- **Hero & Golden Rule Banner:** Includes **View Weekly Plan / Hide Weekly Plan** expandable button revealing Week 1–3+ guidance.
- **Language Switcher:** **🇬🇧 English** vs **🇮🇳 हिंदी (Hindi)** (5 twisters each).
- **5 Twister Selector Cards:** Shows difficulty pill, title, and articulatory focus.
- **Main Flashcard:**
  - Focus label + **Listen Audio (`FaVolumeUp`)** TTS button (`0.7` rate).
  - Large word-by-word animated display + Clinical Tip pill.
  - Action buttons: **Pace Reader / Stop** (highlights word-by-word every `600ms`) and **Practice Speaking / Stop Microphone** (`useSpeechRecognition`, though transcript/accuracy UI is not rendered).

#### 13. Virtual Mirror (`src/components/views/MirrorView.jsx`, Route `/mirror`)
- **Access:** Currently reachable **only** via `DayDetailView` `"Open in App"` (`linkedView: '/mirror'`) or direct URL `/mirror` (missing from all nav menus).
- **Header:** `<BackButton />` (stops camera first), title, and **Turn Off Camera** button (visible when `isCameraActive`).
- **Camera Viewport (`aspect-video md:aspect-[16/10]`):**
  - Mirrored `<video style={{ transform: "scaleX(-1)" }} />` + `"Live Camera"` badge.
  - 3 status overlays:
    1. Requesting Permission (`Starting Virtual Mirror...`)
    2. Permission Denied -> **Try Again** button
    3. Camera Offline / Standby -> **Turn On Camera** button
  - Bottom recording overlay (when active): **Start Practice Recording** button -> switches to `REC mm:ss` + **Stop & Save** button (stops camera & uploads video `.webm`/`.mp4` to Google Drive via `uploadToGoogleDrive`).
- **Mirror Practice Guidelines:** 3 numbered tip cards (*Eye Contact & Posture*, *Mouth Movements*, *Pacing & Breathing*).

---

### 4.5 Records, Analytics, Education & Profile

#### 14. My Records (`src/components/views/RecordsView.jsx`, Route `/records`)
- **Layout:** 4 collapsible accordion sections (default open: `"sounds"`):
  1. **Sound Practice Records:** Table (`Sound`, `Time`, `Date`, **Delete (`FaTrash`)** button)
  2. **Varnmala Practice Records:** Table (`Time`, `Quality`, `Date`, **Delete (`FaTrash`)** button)
  3. **Reading Practice Records:** Table (`Story`, `Time`, `Percentage`, `Date`, **Delete (`FaTrash`)** button)
  4. **Audio Recordings:** Table (`Type`, HTML5 `<audio controls />`, `Date`, **Delete (`FaTrash`)** button)

#### 15. Practice History & Analytics (`src/components/views/HistoryView.jsx`, Route `/history`)
- **Access:** Reachable only from Header Desktop Profile dropdown (**Analytics & Stats**).
- **Top Banner:** Title + `<ShareProgress />` (**Share** button using `navigator.share` + `html2canvas` PNG capture, or **Download** fallback button).
- **3 KPI Cards:** `Total Sessions`, `Total Time`, `Best Sound Time`.
- **Analytics Row:**
  - `Recharts` `<AreaChart>` ("Practice Trends (Last 7 Days)" in seconds)
  - Dark `"Weekly Comparison"` card (`This Week` vs `Last Week` + `% Increase/Decrease` badge)
- **3 Accordion Tables:**
  - Sound Practice Records (grouped by date and session round, showing `New Best! 🏆` badges)
  - Varnmala Practice Records
  - Reading Practice Records

#### 16. Education Center (`src/components/views/EducationView.jsx`, Route `/learn`)
- **Header:** 3D gamified graduation cap badge + title.
- **2 Gamified Tabs (`border-b-[6px]`):** **Knowledge Base** (`articles`) and **FAQs** (`faq`).
- **Knowledge Base:** 3 expandable article cards (*Realistic Stammering Practice Timeline*, *The Neurobiology of Stammering*, *The Iceberg of Stuttering*) with **Read Article**, top-right **Close (`X`)**, and **Close Article** buttons.
- **FAQs:** 5 expandable accordion items.

#### 17. My Profile (`src/components/views/ProfileView.jsx`, Route `/profile`)
- **Access:** Reachable only from Header Desktop Profile dropdown (**My Profile**).
- **Left Column:**
  - **Profile Card:** First-letter avatar circle, name, email, **Edit Profile** button -> toggles inline text input + **Save Profile** button (no Cancel button).
  - **Account Settings Card:**
    - **Change Password** button -> triggers `sendPasswordResetEmail`
    - **Google Drive Storage** button -> displays linked email or `"Connect / Choose Gmail Account"`, triggers `switchGoogleDriveAccount`
    - **Delete Account** button -> permanently `disabled` (`opacity-50 cursor-not-allowed`)
    - **Sign Out** button -> `onLogout()`
- **Right Column:**
  - **Lifetime Overview:** `Total Sessions` + `Minutes Practiced` gradient cards.
  - **Practice Preferences:** Daily goal range slider (`5–60` mins, saves on `onMouseUp`/`onTouchEnd`) + **Push Notifications** toggle switch (requests browser `Notification.requestPermission()`).

---

## 5. Reusable UI Components & Unused Assets

### Active UI Components (`src/components/ui/`)
- `ActivityTimer.jsx` — Circular SVG countdown timer with `sessionStorage` persistence
- `AnimatedButton.jsx` — Framer Motion spring hover/tap button
- `AudioVisualizer.jsx` — Real-time HTML5 Canvas waveform from Web Audio `AnalyserNode`
- `BackButton.jsx` — Glassmorphic pill back button (`navigate(-1)` or custom `onClick`)
- `DarkModeToggle.jsx` — Animated Sun/Moon pill switch
- `ErrorBoundary.jsx` — Global React crash fallback
- `LoadingScreen.jsx` — Fullscreen dark loading overlay (labeled `"SpeechOK"`)
- `Mascot.jsx` — Animated SVG parrot (`mood`: `'happy' | 'sleepy' | 'listening'`)
- `ShareProgress.jsx` — `html2canvas` PNG snapshot + Web Share / Download
- `SmoothReader.jsx` — Word-level animated highlight reader (`layoutId="guidedReadingHighlight"`)

### Orphaned / Partially Wired Components & Hooks
- `src/components/StatCard.jsx` — Polished hover-glow stat card with streak flame badge; **not imported anywhere**.
- `src/hooks/useGamification.js` — Full XP, Leveling, `BADGE_DEFINITIONS` (7 badges), `dailyChallenge`, and confetti celebration system; **not imported anywhere**.
- `src/components/views/PDFStoryViewer.jsx` — Standalone PDF viewer with line-strip bookmarking; **not imported anywhere** (`StoryDisplayModal` has its own PDF implementation).

---

## 6. Prioritized UI/UX Issues, Bugs & Improvement Opportunities

### P0 — Broken Navigation & Functional Bugs
1. **Broken Quick Practice & Timeline Links in `HomeView.jsx`:**
   - Line 98: `id: 'tongue-twisters'` routes to `/tongue-twisters` (does not exist; `Hindi.jsx` uses `/twisters`), causing redirect to `/`.
   - Line 232: `setCurrentView('education')` routes to `/education` (does not exist; `Hindi.jsx` uses `/learn`), causing redirect to `/`.
2. **Missing Routes on Mobile (`< lg` / `< sm`):**
   - `Header.jsx` line 212 slices `navItems.slice(5)`, which **omits `Easy Onset` (`index 4`)** from the mobile menu completely.
   - `Profile` (`/profile`), `Analytics & Stats` (`/history`), and `Virtual Mirror` (`/mirror`) are **completely unreachable on `< 640px` mobile phones** because the desktop profile dropdown has `hidden sm:block` and the mobile menu lacks links to them.
3. **Duplicate Modal & Timer Rendered in `StoriesView.jsx`:**
   - Lines 394–460: Opening a story mounts `<StoryDisplayModal />` twice (Section 1 & Section 2) plus a second `<StoryTimer />`.
4. **Dead Controls / Unfinished Interactions:**
   - `StoryDisplayModal.jsx`: `showMobileBookmarks` button (line 603) toggles state with no rendered drawer; `pageInput`/`handleAddPageBookmark` have no UI.
   - `TongueTwistersView.jsx`: `Practice Speaking` starts speech recognition, but never displays the spoken transcript or word-matching feedback.
   - `VarnmalaView.jsx`: `LetterCard` looks clickable (`cursor-pointer`) but has no `onClick` (e.g., TTS audio pronunciation of the letter).
   - `EasyOnsetView.jsx`: `breathPhase`, `isRecording`, `audioUrl`, and `saveToFirebase` are wired in state/props but have no UI controls or cloud saving.
   - `AuthScreen.jsx`: Ignores `initialMode` (`login` vs `signup`), and lacks a `"Forgot password?"` button even though `AuthContext.resetPassword` exists.

### P1 — Visual & Design System Inconsistencies
1. **Conflicting Visual Languages:**
   - Gamified 3D borders (`EducationView`, `BottomNav`, `.btn-gamified`) vs. sleek dark glassmorphism (`EasyOnsetView`, `VarnmalaView`, `HomeView`) vs. flat legacy cards (`RecordsView`, `HistoryView`, `ProfileView`).
   - Unify around one cohesive token system in `src/index.css` (`@theme` in Tailwind v4) so cards, buttons, headers, badges, and spacing feel like one product.
2. **Dark/Light Mode Gaps:**
   - `TongueTwistersView.jsx` is hardcoded dark (`bg-slate-900`, `text-white`), clashing with Light Mode.
   - `Landing.jsx` and `AuthScreen.jsx` are Light-only with no dark mode support.
   - `ShareProgress.jsx` forces `backgroundColor: '#ffffff'` in `html2canvas` on `HistoryView` — when exported in Dark Mode, white/light text becomes illegible on white background, and the Share button itself gets captured in the screenshot.
3. **Branding & Typography Polish:**
   - `LoadingScreen.jsx` still says `"SPEECHOK"` instead of `"SpeechGood"`.
   - Font Awesome is loaded twice (bundled `@fortawesome/fontawesome-free` in `src/index.css` **and** CDN `<link>` in `index.html`), plus `lucide-react` and `react-icons/fa` are mixed across components. Standardizing on one icon library (`lucide-react` or `react-icons`) reduces bundle weight and sharpens visual consistency.
   - In `Header.jsx`, user avatar uses `user.photoURL`, whereas `ProfileView.jsx` ignores `user.photoURL` and always shows a single initial.

### P2 — UX, Accessibility & Feature Elevation
1. **Surface Gamification (`useGamification` + `StatCard`):** Wire the existing XP, Level, 7 Badges, and Daily Challenge system into `HomeView` and `ProfileView` instead of leaving `useGamification.js` and `StatCard.jsx` unused.
2. **Accessibility Fixes:**
   - Remove `maximum-scale=1.0, user-scalable=no` from `index.html` to allow pinch-to-zoom.
   - Replace clickable `<div onClick>` elements (`HomeView` cards, `StoryCard`, `CategoryCard`, `HistoryView` `SectionHeader`, `EducationView` cards) with semantic `<button>` or proper `role="button"` + keyboard handlers.
   - Add `aria-label`s to all icon-only buttons (`StoryDisplayModal` close/bookmark, `ProfileView` push switch, `PDFStoryViewer` prev/next, `EducationView` close article).
3. **Mobile Ergonomics (`BottomNav` & `StoryDisplayModal`):**
   - Consider a 5-tab `BottomNav` or a clean `"More"` drawer that includes Profile, Analytics, Easy Onset, Breathing, Twisters, Mirror, Records, and Learn.
   - In `StoryDisplayModal`, simplify the bottom bar on small screens (currently 2 stacked toolbars + floating PDF toolbar compete for vertical space).
4. **Profile & Auth Polish:**
   - Add a `Cancel` button when editing `displayName` in `ProfileView`, implement a real confirmation modal or remove the dead `Delete Account` button, and save `practiceTime` reliably on `onChange` (debounced) or explicit Save button rather than only `onMouseUp`/`onTouchEnd` (which misses keyboard arrow adjustments).
   - Add `"Forgot Password?"` flow on `AuthScreen` and respect `initialMode` (`Log in` vs `Get Started`) from `Landing`.

