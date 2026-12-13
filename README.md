# Catalyst — Android-installable PWA

## v235 — WBPSC Exam Simulator & Smart Revision
- Home now includes a WBPSC exam simulator entry point. Configure syllabus/topic, question count (25–200) and duration (10–240 minutes).
- Exam screen adds a question palette, answered/unanswered/review states, mark-for-review, clear-response and submit controls. Keyboard shortcuts: `M` mark for review, `C` clear response, `1`–`4` answer, arrows navigate.
- Practice and mock answers feed the smart revision schedule. Recall intervals: 1, 3, 7, 15 and 30 days; Again resets to 1 day, while Hard/Good/Easy adjust progression.
- Default mock marking in this practice simulator is +1/−0.25/0; this is configurable in the simulator description and is not presented as a universal WBPSC rule.
- Existing question IDs, saved progress, account sync and prior mock records are preserved. Service-worker cache: `psc-quiz-arena-v235`.

## v204 — English Error Correction Rulebook expansion
- Expanded the searchable English Hub rulebook from 20 to **21 chapters**, adding 25 high-frequency competitive-exam grammar rules with incorrect/correct sentence pairs.
- Renamed the Rules tab to **Error Rules** and added a live chapter/rule count at the top of the rulebook.
- Existing Error Correction MCQs, spelling and vocabulary packs, question IDs, and saved progress remain unchanged.
- Service-worker cache bumped to `psc-quiz-arena-v204`.


Mobile-first quiz app with sign-in, instant answer solutions, coins, question navigation, offline caching and an active-student leaderboard. The question bank has 13,000 questions (7,500 original + 5,500 added in v5).\n\n## Release history\nSee the [consolidated version-wise change log](CHANGELOG.md) for the v107–v118 updates from 9 December 2026.

## Product roadmap

## Latest platform improvements

Cloud progress sync, live analytics, user-confirmed PWA updates and deployment instructions are documented in [`docs/CATALYST_SYNC_ANALYTICS_UPDATES.md`](docs/CATALYST_SYNC_ANALYTICS_UPDATES.md).


The next planned expansion—Smart Revision System, Advanced Test Engine, Performance Analytics, Learning Experience and Administration—is documented in [`docs/SMART_REVISION_TESTING_ANALYTICS_ROADMAP.md`](docs/SMART_REVISION_TESTING_ANALYTICS_ROADMAP.md). This is a development specification; features are not considered implemented until their code, security rules and tests are delivered.

## Learning and revision modes
- **Reading Mode** now starts with subject/topic selection and limits the reader to that selected question pool.
- **Flashcards** turn the selected question bank into revision cards with answer and explanation reveal.
- **Current Affairs** is a separate practice section. Upload questions with subject **Current Affairs** and month/topic tags to populate it.
- **Bulk MCQ upload** accepts CSV/Excel with subject, topic, question, four options, answer and optional explanation. Imports remain personal to the account/device; this is not a central publishing console.
- Correct answers earn **10 coins**. A fully correct quiz awards an additional matching bonus, doubling the quiz's earned answer coins.

## Reading navigation and General Science
- Reading Mode hides the bottom tab bar while reading, keeps the Previous/Next controls above it, and supports horizontal swipe navigation.
- Added a **General Science · SSC MTS Level** question bank with 40 original four-option MCQs across Physics, Chemistry, Biology and Environment, each with an answer and explanation.

## Deploy and install on Android
1. Deploy the complete `PSC-APP-main` folder to Netlify (or another HTTPS static host). Do not open `index.html` as a local file.
2. Confirm the site loads over HTTPS and the manifest, service worker and PNG icons are reachable.
3. On Android, open the deployed URL in **Google Chrome**, sign in, then tap the in-app **Install** prompt. If it does not appear, use Chrome menu ⋮ → **Install app** or **Add to Home screen**.
4. After deployment, refresh once so the new service worker is installed. If an old version remains, close the app and reopen it after the service worker updates.

## Firebase setup
Firebase settings are in `config.js`. In Firebase Console:
- Authentication → enable Email/Password and Google. Add the deployed HTTPS domain under Authorized domains.
- Create a Firestore database.
- Apply the rules below.

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /leaderboard/{uid} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null && request.auth.uid == uid;
      allow delete: if false;
    }
  }
}
```

## Navigation and leaderboard changes
- Previous / Next Question controls stay visible below the question; swipe left/right also navigates between questions on touch devices.
- Answer feedback and solution remain visible when navigating back to an answered question.
- Leaderboard fetches the recent-active cohort first (last 7 days, up to 500 records), then ranks by coins; it also shows the signed-in student's rank even when outside the top 10.
- Coin and activity changes sync after answers and quiz completion.

## Important security note
The leaderboard is a client-written scoreboard. The Firestore rules restrict each student to their own record, but a modified client could still submit an inflated coin total. For a high-stakes public contest, validate coin awards in a trusted backend (for example, Firebase Cloud Functions / callable functions) before treating rankings as fraud-proof.

## Offline
The service worker caches the app shell and question bank. Authentication and live leaderboard require an internet connection.

## Question bank (v5 update)
Added from the practice PDFs (all questions included, original questions and their IDs untouched):
- **General Science** (new subject): 6 sets, 1,200 questions
- **Synonyms** (1,105) and **Antonyms** (1,105): new English topics, with explanations
- **Prepositions**: +2,000 (now 2,500) with explanations
- **Phrasal Verbs**: +90 (now 590) with explanations

New questions are appended at the end of `questions.json`, so students' saved "My Mistakes" history stays valid. The service-worker cache was bumped to `psc-quiz-arena-v5` so installed apps pick up the new bank after one refresh. Keep your existing `icons/` folder (192/512 PNG) in the deployed folder.


## v8 — Premium dashboard and advanced English packs
- Updated the interface to a dark navy and electric-violet theme with gold coin accents.
- Replaced horizontal subject/topic chip navigation with full-width vertical subject and topic cards.
- Added a daily dashboard for total coins, coins earned today, coins spent today, questions attempted, daily accuracy and a seven-day activity chart. Coin spending is tracked in the transaction ledger when a redemption is made.
- Added a leaderboard podium for the top three active students, while retaining the signed-in user's rank.
- Added two selectable English topics from the supplied PDFs: **Idioms & Phrases · Advanced (200 questions)** and **Subject–Verb Agreement · Advanced (200 questions)**. The original option order and answer-key letters are preserved. The PDFs provide answer keys but do not provide full grammar-rule explanations for the subject–verb questions.
- The new questions live in `english_advanced_packs.json`; the original `questions.json` and its existing question IDs are unchanged.
- Service-worker cache bumped to `psc-quiz-arena-v8` and the new question pack is cached for offline practice.


## v9 — Local-first startup, install guidance and responsive layout
- The app now opens directly into the practice dashboard as a guest; Firebase sign-in and cloud sync are optional from Profile.
- Removed the blocking "Connecting securely…" startup screen. Firebase connection can complete in the background.
- Added a persistent install card. When Chrome supplies the install prompt, the button opens it; otherwise, the app shows the correct browser steps. iOS Safari gets the Share → Add to Home Screen steps.
- Added a daily practice mission with a 30-question target and progress indicator.
- Added online/offline feedback, service-worker update checks and an app refresh when a newly installed service worker takes control.
- Improved small-phone, tablet and desktop layouts, safe-area spacing, tap targets, keyboard focus states and reduced-motion compatibility.
- Bumped the service-worker cache to `psc-quiz-arena-v9`.

**Install limitation:** browsers require an explicit user gesture and confirmation to install a PWA. The app cannot silently install itself. On Android, use the in-app Install button when Chrome offers it, or Chrome menu → Install app / Add to Home screen.


## v10 — Desktop-first Mock Test Centre refresh
- Desktop opens on a dedicated Mock Test Centre dashboard with a wider, calmer exam-preparation layout.
- Desktop navigation becomes a compact top navigation; mobile retains the bottom navigation.
- Updated the visual system to restrained surfaces, modern compact controls, consistent spacing and responsive layouts.
- Removed the persistent install banner from the dashboard and placed installation controls inside Profile.
- Preserved existing question banks, test engine, history, mistake bank, leaderboard, account sync and offline/PWA behavior.
- Service-worker cache bumped to `psc-quiz-arena-v10`.


## v12 — Error Correction pack, Study Guide, dark mode and extras
- **Dark mode**: Auto / Light / Dark (🌓 button in the navigation, and Profile → Appearance). Choice is remembered on the device. Question text size (Small / Normal / Large) is also in Profile.
- **Error Correction** (new subject, 779 questions) generated from *Error_Correction_Guide.pdf*: chapter-wise "choose the correct sentence" and "spot the error" questions with the rule as the explanation, the 100 most common errors, irregular verbs (V2/V3) and tricky plurals. Stored in `error_correction_pack.json`; existing question IDs are unchanged.
- **Study Guide tab**: all 20 chapters of rules with wrong/correct examples, irregular-verb and plural tables, instant search, and a "Practise this chapter" button.
- **Daily Challenge**: 10 questions, the same set for every student each day, with a once-a-day bonus of coins.
- **Rule of the day** and **Focus areas** (topics below 70% accuracy, one-tap practice) on Home.
- **Keyboard shortcuts** in a test: A–D or 1–4 to answer, ← / → to move, M to mark for review.
- Service-worker cache bumped to `psc-quiz-arena-v12`.


## v13 — Prepositions MCQ pack and reference-style test screen
- **Prepositions · Sets 1–10** (1,000 MCQs from *Appropriate_Prepositions_Notes_and_1000_Practice_Set.pdf*), stored in `prepositions_pack.json`. Correct answers follow the PDF answer key. Every option carries its own explanation after you tap.
- Tapping an option locks it: the right answer turns **green (✓)**, a wrong tap turns **red (✕)**, and all four options explain themselves.
- New test screen: back button, topic title with SET pill, session coins, correct count and accuracy, progress bar with "N left", Q-number badge, star to mark, and a **Prev / count / Next bar fixed over the app** at the bottom.
- Dark theme is now the default (Light/Auto remain in Profile → Appearance). Cache bumped to `psc-quiz-arena-v13`.

## v15 — Refined themes
- Replaced the experimental themes with six calm, premium ones: **Midnight** (default, teal-tinted dark), **Graphite**, **Indigo**, **AMOLED**, **Daylight** and **Cream**; Classic (Auto/Light/Dark) remains.
- Solid cards, a soft top glow, coloured subject icon tiles, a streak + coins row and a "Today" Daily Challenge card on Home. Green/red answer colours are unchanged. Cache bumped to `psc-quiz-arena-v15`.

## v16 — History and General Science additions
- New **History** subject (5 topics): Ancient India, Medieval India, Modern India & Freedom Struggle, Bengal & West Bengal, World History.
- **General Science · Set 7 and Set 8** added (physics, chemistry, biology, space). All with explanations. Stored in `history_science_pack.json`; load order keeps saved-mistake indexes valid.

## v17 — Stability fix
- Saved data from older versions (or incomplete cloud-sync data) is now cleaned on load, so it can no longer crash the Home screen with "Could not load questions". Real errors are now shown with their message and a Reload button.

## v18 — Theme migration fix
- A theme name saved by an older version (e.g. aurora, neon) now falls back to Midnight instead of crashing the navigation.

## v19 — More questions
- Added 237 questions in `more_pack.json`: Subject-Verb Agreement Practice Sets 1–2, Tenses Practice Sets 1–2 (English), History · Art, Culture & Monuments, History · Freedom Movement II, General Science Sets 9–10. Each has an explanation.

## v20 — Docked bottom bar, no repeated questions, real-quiz features
- **Bottom bar fixed**: on phones the tab bar is now docked to the bottom edge with six equal-width tabs (Theme is no longer cut off) and content no longer slides underneath it. Desktop keeps the top navigation.
- **No repeated questions**:
  - 555 duplicate copies of the same question (same wording appearing in several packs) are now skipped automatically. Nothing was deleted, so saved mistakes and history stay valid.
  - The app remembers which questions you have answered (`seen`). New tests pick **unseen** questions first and only reuse the ones you saw longest ago when a topic runs out. Home shows "N new (not seen yet)"; Profile → Question history can reset it.
- **Exam mode** (Home → Mode): no answers shown until you submit, change or clear answers freely, coins/stats awarded at submit. **Practice mode** keeps instant answers + explanations.
- **50:50 lifeline** in Practice mode (3 per test).
- **Resume unfinished test**: leaving a test or closing the app keeps your progress; a Resume card appears on Home.
- **🔖 Saved questions**: bookmark any question; the Review tab (formerly Mistakes) has Mistakes and Saved lists, each with a practice button.
- **Result screen**: "Retry missed" and "Next set" buttons, average time per question.
- **Levels, XP and 11 badges** (Home + Profile).
- **Quiz settings** (Profile): default mode, vibration, sound effects, auto-next.
- Submit confirmation shows answered / unanswered / marked counts; timer turns red in the last minute.
- Service-worker cache bumped to `psc-quiz-arena-v20`.


## v21 — Special Section (subject-wise MCQ banks)
- New `special_pack.json` (3,333 MCQs), shown under "⭐ Special Section" on the home screen.
- One Word Substitution: 1,000 MCQs (4 parts), original options/answer keys with Bengali explanations.
- General Science one-liners (7 PDFs) converted to 2,333 MCQs: Physics & Astronomy, Chemistry, Biology, Sci & Tech, Environment. Wrong options are auto-generated from same-subject answers, so spot-check them.
- Service-worker cache bumped to `psc-quiz-arena-v21`.


## v22 — Special Section expanded
Added Idioms & Phrases (250), Phrasal Verbs (~491), Prepositions (memory-based, partial), Static GK · First in India (partial) and West Bengal Geography one-liners (~650, auto-generated options). Service-worker cache: psc-quiz-arena-v22.


## v23
- App renamed **Catalyst**; compact one-line home header.
- New 'cool' correct-answer chime (rising arpeggio, pitch climbs with streak) and softer wrong tone; sound is on by default (toggle in Quiz settings).

## v24 — 🥇 Gold Set
Added a new subject card **🥇 Gold Set · All English** at the top of the subject list. It combines every English-section question (English topics, Error Correction, One Word Substitution, Idioms, Phrasal Verbs and Prepositions special sets) in one pool, with duplicates excluded. Choose "All topics" for a full mixed set, or pick any individual English topic inside it. Service-worker cache bumped to `psc-quiz-arena-v24`.

## v25 — WBPSC sets under English
Added three topics under the **English** section (pack `wbpsc_sets_pack.json`): WBPSC Clerkship English Mock 5 (100), WBPSC Clerkship GS Mock 5 (100, kept out of the 🥇 English Gold Set because it is General Studies) and WBPSC English MCQ Capsule Part 1 (250). Cache bumped to v25.


## v26
- **Mathematics · Arithmetic**: 22 chapters, 2,295 MCQs (Focus WBCS Arithmetic). Each chapter opens its formula sheet first (type-wise, Bengali + English), then MCQs; practise one type or the whole chapter. Data Interpretation sets show their chart/table above the question.
- **Sequential mode** ("🔢 Sequential 1→end" on Home): go through any subject/topic in order, Q1–50 then 51–100…; progress saved per selection, restart from Q1 or jump to any Q#.
- **English Grammar · Ultra Level** (ultra_pack.json): 129 hard grammar MCQs with explanations; included in the 🥇 Gold Set.
- Cache: psc-quiz-arena-v26.

## v27
- Math timer choice: **⏱ 1.5 min per question** (auto-moves to the next question when time is up; timer pauses once you answer) or **♾ No timer**. Shown on the Math panel and the formula sheet; remembered between visits.

## v28 — Daily Study Planner and pauseable tests
- Added a dedicated **Plan** tab with a daily timetable: add a task, subject/topic, start time and duration; mark sessions complete or remove them.
- Added a configurable daily study-time target and completion progress.
- Added revision prompts for due mistake-bank questions and topics with low recorded accuracy.
- Added a **Pause** control in the test header. Paused tests retain answers and elapsed time and can be resumed from the existing Home resume card.
- Study-plan data is stored with local progress and follows the existing backup and optional account-sync flow.
- Service-worker cache bumped to `psc-quiz-arena-v32`.



## v29 — Learning analytics, expanded achievements and bulk MCQ import
- Extended **Progress & analytics** with a seven-day activity chart, current/best streak, XP total and weekly question activity/accuracy.
- Expanded achievement badges for 500 answered questions, 50 tests, 25 cleared revision questions and a 14-day best streak.
- Added **Bulk MCQ import** under Profile & Backup. Accepts CSV and Excel workbooks (.xlsx/.xls), validates required columns and answer keys, flags duplicate/invalid rows, previews valid questions and imports them into the current user's personal question bank.
- Downloadable CSV template opens in Excel. CSV import works offline; Excel workbook parsing loads the SheetJS reader from a CDN and therefore needs an internet connection the first time.
- Imported questions are included in local backup and the user's existing progress document sync. Large imports may exceed Firestore's 1 MiB document limit because the current app stores progress as one JSON document.
- **Scope/security:** this importer is personal to the current user/device/account; it does not publish questions to all students. A shared admin publishing console requires server-side admin authorization and a separate Firestore question-bank publishing design.
- Service-worker cache bumped to `psc-quiz-arena-v33`.


## v46 — Current Affairs: read first, then mock
- New **Current Affairs · Nov 2025 – Nov 2026** bank (`ca_nov25_pack.json`): 520 MCQs in 19 topics / 85 chapters from the WBPSC Clerkship Prelims current-affairs PDF, each with an explanation; 271 are marked ★ Most Important.
- **Step 1 · Read** — every topic has a read sheet with the chapter key points ("সংক্ষেপে এক নজরে") and an expandable list of every Q&A with the correct answer and explanation.
- **Step 2 · Mock** — exam-mode mocks (answers hidden until submit, negative marking): per topic, per chapter, **Full Mock 50 / 100** across all topics (unseen questions first) and a **⭐ Important-only** mock.
- Current Affairs groups (`ca-*`) are kept out of the subject lists; they appear only in the Current Affairs section (and in Reading Mode).
- Service worker cache: `psc-quiz-arena-v46`.

## v47 — Step-by-step practice flow, one-tap next batch, compact test screen

- Practice setup is now three short screens: **Subject → Topic (only that subject's topics, plus "All <subject> in order") → Start**. Picking English shows English only.
- Choose **10 / 20 / 50** questions per batch and **In order (Q1 → end)** or **Random new**; "In order" is the default and progress is shown on each topic card.
- After a batch, the result screen has **Continue → next N (Qx–y)**, which carries on in order until the topic is finished.
- Compact test screen: shorter header, tighter options, shorter bottom bar.
- Service-worker cache bumped to `psc-quiz-arena-v47`.

## v48 — Deadline countdown island

- A Dynamic-Island-style pill sits at the top centre of every screen (top-right on desktop). Tap it to set an exam date and label, or to see days / hours / minutes / seconds and a progress bar. It turns amber under 24 hours and red under 1 hour.
- The deadline is stored with your progress, so it follows the existing backup and optional account sync.
- Service-worker cache bumped to `psc-quiz-arena-v48`.

## v49 — Island glow, Current Affairs topic-wise only

- The deadline island now glows on both sides (cyan/violet; amber under 24 h; red and faster under 1 h).
- Current Affairs shows only the topic-wise section (Nov 2025 – Nov 2026 topics and mocks). The month-wise list is removed from the screen; no questions were deleted.
- Service-worker cache bumped to `psc-quiz-arena-v49`.

## v65

- Test header no longer covers the question on phones.
- Removed the doubled blank space above other mobile screens.
- Service-worker cache: `psc-quiz-arena-v65`.

## v66

- Progress tab: sortable analytics table by subject, topic or day (7 days, 30 days, all saved).
- Service-worker cache: `psc-quiz-arena-v66`.

## v90 — Coach rotation, revision session size, subject mastery

- **Next best topic now moves on.** The coach ranks topics by due revision, open mistakes, recent accuracy, unseen coverage and days since last practice. Topics you practised lately, or that the coach picked lately, are skipped, and ties rotate daily. Previously it was driven by lifetime mistake counts, so it kept showing the same topic.
- **Revision session size.** Smart revision lets you pick **50 / 100 / 200 / All** questions per session (default 50, remembered on the device). The oldest-due questions come first and the rest stay queued. The result screen offers **Review next batch**.
- **Subject mastery (Progress tab).** A daily-goal ring and a coverage ring, then one row per subject: bar length is questions seen, colour is accuracy. Tap a subject for its topics and a one-tap **Practise** button.
- The **English practice topics** strip on Home is no longer a fixed list of four topics. It shows the six English topics that need you most right now and moves on as you practise.
- The Smart Coach card on Home no longer repeats the topic the practice coach just suggested or you just practised.
- Service-worker cache bumped to `psc-quiz-arena-v90`.

## Power Centre — v91

The Power Centre is available from the mobile app home screen and bottom navigation, and as a dedicated overview in the desktop workspace.

- **Smart recommendations:** transparent, local rules prioritise due revision, then weaker topics with at least five recorded attempts, otherwise a mixed practice baseline. This is not a hosted generative-AI service.
- **Mistake Master and spaced revision:** connects to the existing incorrect-answer scheduler and adds recall ratings with 1, 3, 7 and 15-day review intervals.
- **Exam simulator:** launches the existing 100-question timed exam flow; it is a practice simulator, not a proctored or server-validated examination.
- **Performance intelligence:** uses the answer ledger for recent accuracy, daily activity and topic-level evidence; CSV export is available.
- **Daily mission:** uses existing 50 / 100 / 200 question target controls.
- **Learning library, speed practice, leaderboard, countdown and role-protected content tools:** links into existing app sections rather than duplicating their data.
- **Personal notes:** stored in the user's progress object so they can travel with the existing account sync/backup path.
- **Offline readiness:** reports browser connectivity and service-worker control. Question practice remains local-first; Firebase auth and live leaderboard need a connection.

The Power Centre is additive: existing question IDs, packs, test engine, account flow, coins and theme preferences remain intact. The service-worker cache was bumped to v91 and includes `power-centre.js`.

**Important scope/security note:** browser-only features cannot provide authoritative exam timing, anti-cheat, fraud-proof coin awards or secure administrator publishing. Those require trusted backend functions and Firestore security rules. The in-app Study Tutor currently searches stored questions and displays their saved explanation; it does not call an external AI model.


## v93 — Authenticated backend foundation and AI Tutor connection

Catalyst now includes a Netlify Functions API foundation for secure platform services.

- **Authenticated AI Tutor endpoint:** verifies Firebase ID tokens, applies a per-user request limit, and calls the AI provider only from the server. The provider key is never shipped to the browser.
- **Server-authoritative mock API:** starts attempts from published Firestore `examPacks`, withholds answer keys from the client, records server start/expiry times, and calculates results on the server at submission.
- **Cloud revision API:** stores each signed-in learner's spaced-revision records in a private user subcollection.
- **AI Tutor UI:** the Power Centre Tutor now sends the learner's prompt to the authenticated server endpoint and displays the generated explanation. It requires Firebase sign-in and the Netlify environment secrets below.\n- **Client helper:** `catalyst-backend.js` exposes authenticated calls after Firebase has initialized.
- **Netlify Functions:** configured under `netlify/functions`; runtime dependency is `firebase-admin`.

### Required deployment configuration

Set these Netlify environment variables before enabling the backend:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: the Firebase service-account JSON for project `psc1-bebd7` (store as a secret; never commit it).
- `OPENAI_API_KEY`: server-only AI provider key.
- Optional `OPENAI_MODEL`: defaults to `gpt-4.1-mini`.

Publish exam packs as documents in Firestore collection `examPacks`, with document ID as `packId`, `published: true`, `title`, `durationSeconds`, and a `questions` array. Each question needs `id`, `question` (or `q`), `options` (or `o`), and `answer` (or `a`); optional `explanation` is returned only after submission. Keep this collection write-protected so only trusted administrators can publish or edit it.

### Important rollout status

This commit establishes the protected API and deployment contract; it does **not** claim that the live site is already provisioned. The Netlify secrets, Firestore exam packs and production Firestore security rules must be configured before live AI, official server-scored mocks or cloud revision can be enabled. The existing local practice and progress flow remains available. Review the deployment checklist before exposing these endpoints to learners.


## v94 — Catalyst Learning Intelligence Suite

Added a new Learning Intelligence hub to the mobile Power Centre with ten connected study tools:

- **Knowledge Heatmap:** topic accuracy from the existing answer ledger, revision-due counts and transparent minimum-sample labels. Response speed is not fabricated because per-question timing is not consistently recorded.
- **Exam Priority Radar:** ranks topics by the learner's recorded accuracy and attempt count. It explicitly does not claim to predict actual PYQs; verified year/shift-tagged historical data is needed for that.
- **Smart Flashcards:** generates recall cards from saved mistakes and bookmarked questions, showing the correct answer and stored explanation.
- **Mission 30:** 30-day challenge, configurable 50/100/200 daily targets and progress calculated from answer records.
- **All India Rank Simulator:** honest readiness placeholder until a real server-validated cohort is available; no invented ranks or percentiles.
- **Digital Revision Notebook:** personal notes saved into the existing progress object.
- **Calculation Battle:** 60-second arithmetic rounds with a locally stored personal best.
- **Vocabulary Intelligence:** discovers English/vocabulary-tagged questions in the loaded question bank and launches a practice round.
- **Offline Question Packs:** downloads available question JSON packs into a dedicated device cache; cloud features still require internet.
- **Study Groups:** creates local invite codes. Cross-account membership, shared leaderboards and cloud group messaging are not claimed until a secure group service is deployed.

The suite is additive and uses existing question IDs and progress records. The service-worker cache is bumped to v94. Full browser/device QA and cloud group/rank deployment remain separate rollout steps.


## v95 — Catalyst 2.0 Unified Learning Dashboard

- Added a unified Command Dashboard with today's answers, recent accuracy, due revisions and seven-day activity.
- Added PYQ Intelligence that includes only records explicitly marked verified and carrying exam, year and shift provenance. Existing records without those fields are excluded; no PYQ provenance is fabricated.
- Added Revision Coach, Weakness Elimination, Full Exam Simulator entry point, English Mastery, Maths Speed Lab, Consistency Score, AI Doubt Solver entry point and Weekly Performance Report.
- Practice launchers use the existing question bank and answer ledger. AI Doubt Solver requires the authenticated backend and configured server secrets. Full Exam Simulator currently launches the existing client-side mock flow; server-authoritative scoring still requires Netlify configuration and published Firestore exam packs.
- Service-worker cache bumped to `psc-quiz-arena-v95` and includes `catalyst-2.js`.


## v203 — English vocabulary expansion
- Added Most Asked Spelling Errors (500 MCQs) in `spelling_errors_500_pack.json`.
- Added Top Vocabulary · Moderate Level (500 MCQs) in `top_vocabulary_500_pack.json`.
- Both banks contain four-option questions with explanations. They are original exam-oriented practice, not asserted to be verbatim PYQs.
- Registered both packs in the lazy-load manifest and bumped the service-worker cache to v203.
