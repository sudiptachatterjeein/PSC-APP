# v277 — Remove duplicate Last Minute English questions

- Deduplicated the Last Minute Grammar Mix pack by normalized question text, retaining the first occurrence and updating topic counts.
- Deduplicated the Last Minute English Mixed pack by normalized question text, retaining the first occurrence and updating topic counts.
- Confirmed no exact normalized question-text overlap between the seven Last Minute English packs.
- Updated the service-worker cache and app version to v277.

# v276 — GK bank deduplication and release cache

- Validated the 5,000-question General Knowledge pack for unique question text; removed repeated questions and backfilled from Static GK.
- Updated the app and service-worker cache version to v276.

# v275 — 5000 Most Asked General Knowledge

- Added a dedicated 5,000-question General Knowledge collection in the practice library.
- Compiled 3,608 high-frequency BlackBook General Awareness MCQs plus 1,392 non-duplicate Static GK MCQs.
- Preserved available answer options, explanations, source tags and topic-wise categorisation.
- Registered the new question pack for lazy/background loading and bumped the service-worker cache to v275.

# v271 — Concept UI
- New look: calm solid cards, thin borders, no hard shadows. Daylight theme is indigo on cream, AMOLED theme is teal on black (new installs default to AMOLED; existing users keep their theme).
- Home: daily-goal card, thin progress bars, quieter subject tiles, bottom tabs with a top indicator, teal/indigo Resume bar.
- Quiz: borderless question text, slim progress bar, softer green/red answer states, rounded Prev/Next bar. Quiz logic, data and sync are unchanged.

# v249 — Coin Centre + Subject Learning Report
- Added a compact Coin Centre to the full Catalyst app with current balance, daily/7-day earnings, daily practice progress and a clear explanation of existing coin rules.
- Added a transaction-history view and subject-level analytics: question-bank size, unique questions attempted, attempts, accuracy, correct/wrong answers, due reviews and topic-by-topic breakdown.
- Added immediate feedback when existing first-time-correct-answer coins are awarded and a single quiz-completion coin summary. No second reward ledger or new client-side coin minting was introduced.
- Preserved existing question IDs, answer history, coin balance, reward IDs, quiz engine and current UI/navigation.

# v242
- New Home: one "Start today's session" button, daily goal ring, exam countdown, "Picked for you" rows, subject progress tiles.
- New question list (palette) and "Mark for review" in every quiz; compact bottom bar; light vibration on answer.
- Progress (mistakes, bookmarks, revision, seen) is now also stored by question ID, so adding/removing/re-ordering question files no longer mixes up saved progress.
- Faster, lighter loading: question files load from your own site first (mirrors only if that fails), no second copy in browser storage, fewer recalculations, fonts no longer block the first screen.
- Service worker rewrite: app opens instantly from cache and updates quietly ("A new version is ready" notice). Question banks are cached separately and re-checked once a week. Bump PACK_VERSION in sw.js whenever you change a question file.
- New installs default to the light "Fresh" theme; existing users keep their theme.

## v238 — 2026-12-13 · PSC Pro feature expansion

- Added editable practice presets for Clerkship, Miscellaneous, WBCS and quick section tests; presets are clearly labelled as practice configurations, not official exam notifications.
- Added section-specific timed mocks, recent mock comparison, weekly/monthly study planning with task completion and JSON export.
- Added in-quiz question reporting with local report storage and export, plus adaptive practice prioritising due revisions and repeated mistakes.
- Added the PSC Pro dashboard to the main app and refreshed the offline cache.

# PSC-APP — Consolidated Change Log

## v236 — 2026-12-13 · Focus Lock + chapter mastery

- Added Focus Lock access directly on the Practice screen, with reliable duration selection for 15, 25, 45 or 60 minutes.
- A chapter practice round now includes every question in that topic; partial ranges do not count as full-topic rounds.
- Topic rows turn green after one completed full round and purple after 10 full rounds; progress displays 0–10.
- Existing historic partial-round counts are not misrepresented as full-topic mastery; new full rounds are tracked separately.
- Bumped the service-worker cache to v236 and added a syntax check for `focus-arena.js`.


## v235 — 2026-12-13 · WBPSC exam simulator + smart revision

- Added a configurable WBPSC-style mock simulator: choose subject/topic, 25/50/100/200 questions and duration; default practice marking is +1/−0.25/0.
- Added a computer-based test question palette with answered/unanswered/marked-for-review states, jump navigation, clear response, submit confirmation and keyboard shortcuts (M to mark, C to clear).
- Saved marked question IDs with completed mock history. Existing mock scoring, answer records, question IDs and progress format are retained.
- Improved spaced revision intervals to 1, 3, 7, 15 and 30 days, with Again/Hard/Good/Easy recall ratings; added home and Review dashboard entry points for due revision and mistakes.
- Added `wbpsc-exam-revision.js`; service-worker cache bumped to v235.

**Release series:** Catalyst / PSC-APP v107–v118  
**Consolidated on:** 9 December 2026  
**Branch:** `main`

This log consolidates the release-related GitHub commits and the requested feature work visible in the 9 December development session. Version entries describe changes confirmed by repository commits; broader feature notes are included only where they are supported by the session history. A version bump or service-worker commit is listed with the functional change it accompanies rather than as a separate user-facing feature.

## v226 — 2026-12-12 · BlackBook GS pack

- Added **BlackBook · General Awareness (Top Questions)**: 3,608 MCQs across 14 topics (History, Art & Culture, Geography, Polity, Economy, Physics, Chemistry, Biology, Ecology, Sports, Awards, Books, General Science, Current Affairs/Misc), stored in `blackbook_ga_mcq_pack.json` and registered in `index.html`, `classic.html` and the offline-download list.
- Added **BlackBook GS Read mode** (`blackbook-read.html`): 2,030 question–answer pairs from `blackbook_ga_qa_only_flashcards.json`, read-only (category filter, search, bookmarks, remembers position). Not loaded into quizzes. Linked from the app's Me screen footer.
- Service-worker cache bumped to v234.

## v225 — 2026-12-12 · Arena UI: new Home, Subjects and Topics

- New Home: one big action (Continue session / Start 10 questions), four quick tiles (Mock, Revise, Saved, Stats) and a subject grid, under the XP/quest/focus cards.
- New Subjects screen (tile grid + full-mix button) and Topics screen (search, completion marks, counts). `content-visibility` keeps long topic lists fast.
- Same actions and saved data as before.

## v224 — 2026-12-12 · Back flow + speed

- **Back button:** quiz → topic list → home → (second back within 2 s) exits the app. Results also go back to the topic list.
- **Speed:** `nav-flow.js` batches progress saves (previously the whole progress object was written to storage on every single answer) and caches the weak-topic calculation.
- Arena theme: floating bottom dock on phones, rounder quiz cards, no tap delay.

## v223 — 2026-12-12 · Arena Neon theme (re-applied on v222)

- Added the **Arena Neon** theme (`arena-theme.css`): near-black navy + lime accent, rounded cards, bold numerals. Becomes the default once on update; switch back in Settings → Theme. Cache bumped to v223.

## v216 — 2026-12-11 · Dark status bar

- The phone status bar colour (`theme-color`) is now synced to the active theme and quiz screen, so dark/AMOLED themes no longer show a bright white strip at the top (which also wastes battery on OLED screens).

## v215 — 2026-12-11 · English Hard Level, batch 1

- Added `english_hard_01.json`: 120 original hard-level English MCQs in 12 topic chapters under **🔥 English · Hard Level (Topic-wise)** — Synonyms, Antonyms, Idioms, One-word substitution, Error spotting, Subject–verb agreement, Tenses, Prepositions & phrasal verbs, Articles/pronouns, Voice & narration, Spelling & confused words, Sentence improvement.
- Every question has an English explanation plus a short Bengali note. Pack is appended last, so saved progress stays valid. Cache bumped to `psc-quiz-arena-v215`.

## v214 — 2026-12-11 · Focus Arena

- New `focus-arena.js`: **exam countdown** with phase (Build / Strengthen / Revise) and a daily new-question pace, **Focus Lock** sessions (15–60 min, wake-lock, breaks if you leave the app, 1.5× XP for a clean run), **today vs yesterday** bar and **8 badges**.
- Cache bumped to `psc-quiz-arena-v214`.

## v213 — 2026-12-11 · Habit Engine (retention hooks)

- New `habit-engine.js` + `habit-engine.css`, layered on the existing quiz engine (no question data or saved progress touched).
- **XP, levels and ranks** (Aspirant → Unbeatable): +10 per correct answer, +2 for trying, combo bonus from a 5-answer streak, +15 for fixing an old mistake. Level-up celebration.
- **Streak shield**: earned every 7-day streak (max 3); automatically saves a streak if exactly one day is missed. Red countdown banner when today's practice is still pending.
- **Daily quests + surprise chest**: three quests scaled to your level; finishing them opens a variable reward (XP, 18% golden chest with bonus coins, small chance of a shield).
- **Consistency heatmap** (16 weeks) with week-on-week trend, **Beat your ghost** target from your last/best mock, and a due-mistakes shortcut.
- Cache bumped to `psc-quiz-arena-v213`.

## v205 — 2026-12-11 · Focus WBCS Physics (500 questions)

- Added `focus_physics_pack.json`: 500 bilingual (English + বাংলা) General Science · Physics MCQs (Q501–Q1000 of *Focus WBCS – General Science 5000 MCQs, Part 02*), under a new **⚛️ General Science · Physics (Focus WBCS)** group.
- 8 chapters: Thermodynamics, Sound and Waves, Light and Optics, Reflection and Refraction, Human Eye and Vision, Electricity, Magnetism, Electromagnetic Induction and AC. Every answer was cross-checked against the book's Quick Answer Key; each question has a Bengali explanation.
- Pack is appended last in `PACKS`, so saved question numbers stay valid. Service-worker cache bumped to `psc-quiz-arena-v205`.

## v202 — 2026-12-11 · New "OMR Sheet" design

- New default theme **OMR Sheet** (light) and **OMR Night** (dark), styled after exam-hall answer sheets: ballpoint-navy text, OMR-magenta accents, answer options drawn as bubbles that fill when picked, timing-mark strip under the header.
- Existing users are moved to OMR once (dark-mode users get OMR Night); all old themes stay in Settings → Theme.
- New file `omr-theme.css`; Archivo added for headings.

## v201 — 2026-12-11 · Login & sync fixes

- **Cross-device sync:** progress from another device is now always merged. Previously it was silently dropped whenever this device had saved more recently (or its clock was ahead).
- **Account switching:** signing into a different account on the same device no longer merges the previous person's coins/history into the new account. The old progress is backed up locally (`sscq_v2_backup_<uid>`) and the new account starts from its own cloud copy.
- **Sync flicker loop:** the app no longer reacts to its own Firestore writes (pending writes / echo), which caused repeated "Syncing" flashes and extra writes.
- **Stuck status:** the sync badge no longer stays on "Paused" or "Offline" after returning to the app or reconnecting.
- **Login at startup:** if Firebase failed to load (slow/offline start), sign-in now retries automatically on reconnect and when the user taps Sign in. Before, signing in after a failed start left the app showing "Not signed in".
- **No "Sign in" flash:** while Firebase restores the saved session, the UI shows "Checking sign-in…" instead of briefly asking a logged-in user to sign in.
- **Sign-in sheet:** buttons are disabled while a request is in flight (no double submits), Enter submits, and Google sign-in falls back to redirect when the popup is blocked.
- **Desktop:** desktop.html now merges the cloud copy before every save instead of overwriting it, so it can no longer wipe progress made on the phone.

## v177 — English Grammar 20 Sets (4,000 questions)
- Added all 4,000 questions from *English Grammar – 20 Practice Sets* (`english_grammar_20_sets.json`) under the **📘 English** subject: error spotting, fill in the blanks and choose-the-correct-answer.
- Sorted into 13 topic chapters (Tenses, Articles, Pronouns, Conjunctions, Subject–Verb Agreement, Voice, Narration, Spelling, Nouns, Adjectives, Adverbs, Verbs, Determiners), each named "· Grammar Sets". Every question keeps the PDF answer key, the rule explanation and its set/question source.
- Pack is appended last in every loader, so saved progress stays valid. Cache bumped to v177.

## v173 — Static GK Book
- Added the complete *Static GK (Ch 1–40)* PDF as `static_gk_book.pdf`, with a new **📖 Static GK Book** tile in Learning Intelligence that lists all 40 chapters and opens the PDF at each chapter's first page. PDFs are streamed from the server and are not cached by the service worker. Cache bumped to v173.

## v172 — Capsule Part 1 and Static GK (40 chapters)
- Added **WBPSC GS MCQ Capsule Part 1** (500 MCQs) to the existing 📚 capsule subject, which now covers Parts 1–3 (1,500 MCQs).
- Added new subject **🧭 Static GK · Focus WBCS** (`static_gk_pack.json`): the 50 practice MCQs from each of the 40 chapters (2,000 MCQs), with the PDF answer key. Chapters 9–16 are in English, the rest in Bengali.
- Both packs are appended last in every loader, so saved progress stays valid. Cache bumped to v172.

## v171 — WBPSC GS MCQ Capsule Parts 2 & 3
- Added 1,000 General Studies MCQs from *WBPSC Clerkship Prelims GS MCQ Capsule* Part 2 (Q501–1000) and Part 3 (Q1001–1500), stored in `wbpsc_gs_capsule_pack.json` as a new subject card **WBPSC Clerkship · GS MCQ Capsule**.
- Each question keeps the PDF answer key and its Bengali explanation (with the WBCS/Misc source year where given).
- Pack is appended last in every loader, so existing question numbers, saved mistakes and history stay valid. Cache bumped to v171.

## v169 — Mock test and study resume fixes
- Mock tests no longer reveal the correct answer after you tap an option. You can change or clear an answer until you submit, and answers are recorded at submit.
- Pausing a study session now keeps it, so the Resume study card appears on Home again.

## v168 — Sync write-loop fix
- Fixed a loop where two signed-in devices kept re-saving each other's progress many times per second. This used up Firebase's free daily write quota and made sync fail with server errors.
- A change arriving from another device now triggers a save only when this device really has data the cloud copy lacks, and such saves are capped at 3 per 2 minutes.
- Progress is trimmed automatically before upload if it ever approaches Firestore's 1 MiB document limit (local data is untouched).

## v118 — Subject dashboard and interface refresh
- Added a dedicated UI module for Mathematics and English.
- Reworked the subject entry experience into a chapter/topic dashboard rather than a plain HTML topic bar.
- Added subject overview metrics for available questions, attempted questions and recorded accuracy.
- Added separate entry actions for full-subject practice and mock practice.
- Refreshed compact home styling, subject cards, icon treatment and responsive spacing.
- Removed the Power Centre script from the main page loading path.
- Updated app build metadata and service-worker cache to v118.

## v117 — Dark Intelligence home dashboard
- Redesigned the home dashboard with the Dark Intelligence visual direction.
- Kept direct Mathematics and English access on the home screen.
- Published v117 build metadata and refreshed the service-worker cache for the dashboard.

## v116 — PWA cache and offline asset reliability
- Fixed the offline precache flow so one unavailable optional asset does not abort the entire update.
- Refreshed the service-worker cache and release metadata for v116.

## v115 — PWA update activation
- Improved service-worker update activation so a newly deployed version can take control without relying on a manual browser refresh.
- Versioned the service-worker registration URL to encourage update checks.
- Preserved the app's existing question and study data paths.

## v114 — Compact home dashboard
- Reorganized the home screen into compact grouped action buttons to reduce vertical scrolling.
- Polished the topic-list typography.
- Updated the service-worker cache for the compact dashboard.

## v113 — Compact mock-test topic selection
- Changed the mock-test topic picker to show topic names in a compact list rather than oversized topic descriptions/cards.
- Refreshed the service-worker cache for the updated topic picker.

## v112 — Update delivery and cache behavior
- Disabled stale HTTP caching during service-worker update checks so deployed assets can be fetched more reliably.
- Published the v112 build metadata.

## v111 — Test-result chart and PWA reliability
- Replaced the test-result score ring with a centered, full-width line chart.
- Improved the service worker with a resilient network-first strategy to reduce intermittent update failures.
- Refreshed the service-worker cache and release metadata.

## v110 — Responsive layout
- Improved the main app layout to fit mobile screen sizes.
- Improved the desktop page's responsiveness on mobile screens.
- Refreshed the service-worker cache for the responsive layout.

## v109 — Authentication click handling
- Fixed PSC app authentication click handling.
- Refreshed the service-worker cache for the authentication fix.

## v108 — Google sign-in fallback
- Fixed the Google login fallback in the core app.
- Added a desktop Google sign-in popup fallback.
- Refreshed the service-worker cache and release metadata.

## v107 — Desktop Google sign-in fallback
- Added a more robust Google sign-in fallback for desktop browsers.
- Refreshed the service-worker cache for the release.

---

## Cross-version work retained in the app

The following are ongoing app capabilities, not newly introduced in every version above:
- Direct Mathematics and English access.
- Existing question banks and topic-based practice.
- Mock tests, revision, performance history and study progress.
- Google authentication and account/profile flows.
- Coins, sync and leaderboard features.
- PWA installation and update handling.

## Release verification notes

- Latest repository build metadata at the time this log was written: **v118**.
- Latest service-worker cache namespace: **psc-quiz-arena-v118**.
- Main branch contains the v118 subject UI module and its script reference.
- GitHub commits confirm the source changes; production deployment and live-browser behavior still need to be checked on the hosting URL.

## v124 — New compact interface
- index.html rebuilt from scratch: Home, Practice, Review, Me tabs; compact quiz with instant green/red feedback, per-option notes and explanation; Sync button in the header.
- Same data: question packs, saved progress (sscq_v2) and Firestore document users/<uid> are unchanged.
- Previous interface kept as classic.html (reading mode, flashcards, current-affairs reader, math formulas, leaderboard, planner, bulk upload).

## v125
- Mock test mode: 1 minute per question, countdown timer, 0.25 negative marking, answers shown only after submit.
- Resume an unfinished quiz or mock test from Home.
- Weakest topics list on the Review tab; text size setting (small, medium, large).

## v126
- Pause button in quizzes, mock tests and study: progress (and the mock timer) is saved and a Resume card appears on Home.
- Submit button with confirmation in quizzes and mock tests.
- Question range (for example 101 to 300) and sizes up to 200 for practice, mock tests and study.
- Study mode: flashcards (Again / Knew it) and reading mode with answers shown.

## v127
- New minimal app icon (white C with an amber dot on teal) and matching manifest colours.

## v128
- Days now follow your local time (the daily count, chart and streak no longer reset at 5:30 AM IST).
- Android Back button: closes a sheet, steps out of a topic list, pauses a quiz or study session, or returns Home instead of closing the app.
- Un-starring a saved question now syncs across devices and stays removed.
- Search box on Practice finds any topic across all subjects.
- Starting a new quiz asks before replacing a paused one.

## v174 — English Hub

- Practice → English Hub: 20 chapters of rules with right/wrong examples, 77 phrasal verbs, 145 appropriate-preposition entries, irregular verbs and plurals, and topic-wise English practice.
- New files: `english-hub.js`, `english_ref.json`. Service-worker cache: `psc-quiz-arena-v174`.


## v270 — Last Minute English mixed practice
- Added a separate 5,000-question English mixed practice pack under English → Last Minute.
- Includes 2,000 grammar fill-in-the-blank questions, 1,500 vocabulary questions and 1,500 phrasal-verb questions.
- Added the pack to the question index, highlighted its topic tiles and updated the Last Minute total to 21,300 MCQs.
- Bumped the service-worker cache version so updated files are fetched after deployment.

## v274 — Last-minute Blitz, zoom lock, hardening
- New **Blitz** mode (`#z`): balanced, unseen-first practice across 78k+ questions. Modes: Mixed, Fresh only, Weak spots, Mistake marathon; sizes 25–500 or endless; optional speed timer; auto-next; exam countdown and daily goal.
- Zoom lock: viewport `maximum-scale=1, user-scalable=no`, `touch-action: manipulation`, iOS gesture blocking, 16px inputs.
- Guards against crashes from stray test/topic actions; stuck coin-claim queue capped at 300; Blitz session excluded from cloud sync.
