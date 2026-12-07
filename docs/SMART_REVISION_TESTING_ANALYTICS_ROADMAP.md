# Catalyst — Smart Learning, Revision & Examination Feature Specification

This document defines the next product-development scope for Catalyst. It is a specification and implementation roadmap; listing a feature here does not mean that it is already implemented in the deployed app.

## Product goal

Evolve Catalyst from a question-practice PWA into a complete exam-preparation platform with a personalised revision planner, reliable mock-test engine, actionable performance analytics, resilient learning experience and secure administration tools.

## Existing foundation to preserve

The current app already has a mobile-first PWA structure, a cached question bank/app shell, offline practice support, responsive layouts, theme preferences, guest-first/local-first use, Firebase Authentication and optional cloud synchronisation, question navigation, practice missions and leaderboard functionality.

New work should:
- Preserve existing question IDs and saved mistake references.
- Keep guest/local practice available where possible.
- Treat Firebase as the identity and cloud-sync layer, not as a substitute for server-side exam validation.
- Version IndexedDB/local storage records and service-worker caches when data formats change.
- Avoid breaking installed PWA users during upgrades.

---

# B. Smart Revision System

## B1. Daily time-wise revision planner

Give each student a configurable daily timetable.

### Student experience
- Student chooses available study days, start/end times, preferred session length, break length and target study hours.
- Student selects subjects, topics, exam date and priority.
- Planner creates a daily schedule containing learning, revision, practice tests and mistake review.
- Student can edit, postpone, complete or skip a scheduled task.
- Missed tasks are rescheduled intelligently instead of silently disappearing.
- Calendar views: Today, Week and Month.
- Show planned minutes, completed minutes, completion percentage and study streak.
- Provide optional reminders, with permission requested only when notifications are enabled.

### Suggested daily plan example

| Time | Activity | Duration |
|---|---|---:|
| 06:00–06:25 | Due revision cards | 25 min |
| 06:25–06:55 | Current affairs | 30 min |
| 06:55–07:35 | New topic learning | 40 min |
| 07:35–07:45 | Break | 10 min |
| 07:45–08:15 | Topic practice | 30 min |
| 19:00–19:30 | Weak-topic revision | 30 min |
| 19:30–20:00 | Timed mock test | 30 min |
| 20:00–20:15 | Mistake analysis | 15 min |

This is an editable sample, not a fixed schedule.

### Planner rules
- Never schedule overlapping sessions.
- Respect the student's available hours and selected rest days.
- Prioritise overdue revision, weak topics and upcoming exam coverage.
- Keep a reasonable daily workload; allow the student to reduce it.
- Recalculate future tasks when the student changes availability.
- Track actual study time separately from planned time.

## B2. Spaced repetition engine

Schedule review sessions using configurable intervals, initially 1, 3, 7, 15 and 30 days.

For every question or revision card, record:
- Last reviewed date.
- Next due date.
- Number of successful reviews.
- Recall rating: Again, Hard, Good or Easy.
- Current interval and review state.

Suggested behaviour:
- Again: repeat soon (for example, later in the same session or next day).
- Hard: use a short interval.
- Good: advance to the next interval.
- Easy: increase the interval more quickly.

The intervals must be configurable and should be tuned from real student usage. Do not treat a single correct answer as proof of mastery.

## B3. Weak-topic identification

Calculate topic-level performance using a meaningful minimum sample size. Consider:
- Recent accuracy.
- Overall accuracy.
- Number of attempts.
- Time per question.
- Repeated incorrect answers.
- Confidence/recall ratings, if collected.

Label topics as Needs Attention, Improving, Strong or Not Enough Data. Avoid classifying a topic from one or two questions.

## B4. Incorrect-answer revision list

- Automatically add incorrect answers to My Mistakes.
- Preserve question ID, selected answer, correct answer, explanation and attempt date.
- Allow retry, mark as understood, add a personal note and remove from the active review queue.
- Keep the historical attempt record even if a question is removed from the active queue.
- Provide filters by subject, topic, date and mistake frequency.

## B5. Bookmark questions

- Bookmark/unbookmark any question.
- Add optional personal labels or folders.
- Search and filter bookmarks.
- Sync bookmarks for signed-in users and retain them locally for guests.
- Preserve bookmarks across question-bank updates by using stable question IDs.

## B6. Topic-wise revision notes

- Allow students to create notes linked to a subject, topic or question.
- Support plain text and basic formatting.
- Search notes and filter by topic.
- Save drafts automatically.
- Sync signed-in notes safely; retain local notes for guests.
- Provide export/backup so notes are not locked into the app.

## B7. Revision history

Record completed revision sessions, reviewed questions, recall ratings, duration and outcome. Provide a timeline and filters. Students should be able to see what was revised, when it was revised and what is due next.

## B8. Automatic revision recommendations

Generate explainable recommendations from due reviews, mistake history, weak-topic scores, exam date and planner availability.

Example:
"Revise Indian Polity for 20 minutes today: recent accuracy is low across 18 attempts. Then complete a 10-question practice set."

Show why each recommendation was made and let the student accept, reschedule or dismiss it. Do not make opaque or punitive recommendations.

---

# C. Advanced Test Engine

## C1. Test creation and configuration

A test can define:
- Title, instructions and subject/topic coverage.
- Number of questions and total duration.
- Section structure and per-section duration.
- Marks per correct answer.
- Negative marks per incorrect answer.
- Whether unanswered questions receive zero.
- Question randomisation and option randomisation.
- Attempt limit, availability window and pause policy.
- Practice mode or controlled examination mode.

Store a snapshot of the test configuration with each attempt so later configuration edits do not change an already-started test.

## C2. Pause and resume

- Provide a visible Pause Test control when the test policy permits it.
- Save current question, selected answers, review flags and remaining time.
- Resume from the exact saved state.
- Persist locally first, then synchronise to the cloud when signed in and online.
- Show last-saved status and recover gracefully after refresh, tab closure or device restart.
- Prevent two active devices from silently overwriting the same attempt.

For a strict timed exam, pausing must be disabled or explicitly controlled by the exam administrator. For a practice test, pause can stop the timer. In controlled tests, the trusted backend must determine elapsed time and expiry; never trust a client-side countdown as the source of truth.

## C3. Auto-save answers

- Save every answer change immediately to local durable storage.
- Debounce cloud writes where appropriate without delaying local persistence.
- Display Saving, Saved or Offline — saved on this device.
- On reconnect, synchronise safely and resolve conflicts using attempt version numbers.
- Never silently discard a newer answer.

## C4. Negative marking configuration

Support configurable positive marks, negative marks and unanswered marks at test or section level. Display the marking scheme before the test begins. Use the same scoring rules for result calculation and review.

## C5. Random question generation

- Generate a balanced paper from selected subjects/topics and difficulty levels.
- Avoid duplicate questions in one attempt.
- Save the selected question IDs and order in the attempt snapshot.
- Randomise answer options only when the answer key and explanation mapping remain correct.
- Make tests reproducible for audit and review.

## C6. Section-wise time limits

- Support a total timer and optional section timers.
- Clearly display remaining time for the active section.
- Define whether unused section time carries forward.
- Auto-submit or lock a section when its configured time expires.
- Validate all timing rules on the backend for controlled exams.

## C7. Question navigation palette

Show question numbers with clear states:
- Not visited.
- Visited but unanswered.
- Answered.
- Marked for review.
- Answered and marked for review.

The palette must be keyboard accessible and usable on small screens.

## C8. Mark for review

Allow a student to flag a question and return later. A review flag is separate from whether the question has an answer. Include a final review summary before submission.

## C9. Previous and next question

Provide Previous and Next controls, direct palette navigation and keyboard shortcuts where appropriate. Preserve selected answers and feedback when navigating.

## C10. Full-screen examination mode

Offer an optional full-screen mode with a clear exit warning. Explain browser limitations: a web app cannot guarantee kiosk-level lockdown or prevent a student from switching applications. Do not claim anti-cheat protection that the browser cannot enforce.

## C11. Automatic submission

- Submit when the authoritative deadline expires.
- Show a clear final confirmation for manual submission.
- Prevent duplicate submissions using an idempotent attempt ID.
- Preserve an immutable submitted result and answer snapshot.
- If offline at expiry, mark the attempt as pending verification and apply the configured exam policy when connectivity returns; do not fabricate a trusted server timestamp.

## C12. Test history and retake

- List in-progress, submitted, expired and pending-sync attempts.
- Show score, accuracy, duration and review status.
- Allow retake when permitted.
- Create a new attempt ID for every retake; never overwrite the previous result.
- Allow review of questions and explanations according to test settings.

---

# D. Performance Analytics

## D1. Personal performance dashboard

Show a concise overview:
- Tests attempted and completed.
- Total questions attempted.
- Overall accuracy.
- Average score.
- Study time.
- Current study streak.
- Topics due for revision.
- Recent improvement trend.

## D2. Subject-wise accuracy

Calculate correct answers divided by attempted questions for each subject. Display sample size alongside percentages.

## D3. Topic-wise performance

Show topic accuracy, attempts, average response time, trend and confidence level. Include a "Not enough data" state for small samples.

## D4. Speed versus accuracy

Compare average response time with correctness. Identify topics where the student is slow, inaccurate or both. Avoid encouraging speed at the expense of learning.

## D5. Weak and strong topics

Use recent and historical performance with minimum sample thresholds. Explain why a topic is marked weak or strong and let students inspect the underlying questions.

## D6. Daily and weekly progress

Show questions attempted, revision minutes, tests completed and accuracy by day/week. Distinguish active study time from time the app was merely open.

## D7. Test comparison

Compare selected attempts using score, accuracy, subject/topic breakdown, time spent and mistakes repeated. Ensure comparisons use compatible marking schemes.

## D8. Improvement percentage

Show change between comparable periods or tests. Define the formula and baseline clearly; avoid misleading percentages when the previous value is zero or sample sizes differ substantially.

## D9. Study-time analysis

Summarise planned versus actual study time, time by subject and consistency. Let students correct accidental or interrupted sessions.

---

# E. Learning Experience

## E1. Responsive mobile and desktop interface

Preserve the mobile-first PWA experience while using available desktop space effectively. Maintain accessible touch targets, keyboard navigation, readable typography and safe-area spacing.

## E2. Dark and light mode

Retain the existing theme preferences. Ensure new planner, test, chart and admin screens respect the selected theme and contrast requirements.

## E3. Offline practice mode

- Keep the app shell and question bank available offline through the service worker.
- Store answers, bookmarks, notes and revision progress in IndexedDB.
- Clearly label features that require connectivity, such as live leaderboard or account authentication.
- Never show a false "cloud synced" state while offline.

## E4. Background data synchronisation

Use a durable outbox/queue for offline changes. Each change should have a stable ID, owner UID, entity version and timestamp. Retry safely with backoff and idempotency. Resolve conflicts explicitly, especially for active test attempts.

## E5. Loading indicators

Use skeletons or progress indicators for initial loading, test generation, analytics and cloud sync. Avoid blocking the whole app when only one panel is loading.

## E6. Error messages and recovery

Show actionable messages for network failure, permission denial, expired session, invalid data and sync conflict. Provide retry where safe. Log technical details without exposing credentials or private tokens.

## E7. Search and filter questions

Support search by question text, subject, topic, difficulty, bookmark and mistake status. Keep search usable on mobile and do not download unnecessary data for every keystroke.

## E8. Notes and bookmarks

Make personal notes and bookmarks accessible from the question screen, revision planner and dashboard. Keep the same stable question identity across all entry points.

## E9. Downloadable performance reports

Allow students to export their own performance and revision history as CSV or PDF. Include date range and filters. Do not expose other students' private data in individual exports.

---

# F. Administration and Content Management

## F1. Admin dashboard

Provide role-based access for administrators, content editors and students. Admin permissions must be enforced by trusted backend/security rules, not merely by hiding UI controls.

## F2. Add, edit and delete questions

- Create and edit question text, options, answer key, explanation, subject, topic and difficulty.
- Validate that exactly one correct answer exists where the question type requires it.
- Use soft deletion or archival where historical attempts reference a question.
- Record who changed content and when.

## F3. Bulk Excel/CSV question import

- Provide a documented import template.
- Validate headers, required fields, answer keys, duplicate IDs and subject/topic references.
- Show a preview and validation report before committing.
- Support row-level error reporting and safe rollback.
- Preserve existing question IDs and avoid destructive replacement.

## F4. Subject and topic management

Allow authorised editors to add, rename, reorder, archive and map topics to subjects. Prevent deletion when historical questions or student records depend on the topic unless a migration is supplied.

## F5. Test creation

Allow admins to configure test blueprint, duration, sections, marking, question selection, availability, attempts and pause policy. Preview the paper before publishing.

## F6. Question approval workflow

Use Draft → In Review → Approved → Published → Archived states. Keep revision history and reviewer notes. Only authorised approvers can publish content.

## F7. Student activity monitoring

Show aggregate usage and operational health. Restrict access to identifiable student-level information to authorised roles, log admin access and avoid collecting unnecessary personal data.

## F8. Leaderboard management

Keep public leaderboard fields minimal. Validate scores and coin awards on a trusted backend. Add abuse reporting, rate limits and moderation controls. Never trust client-submitted totals for competitive rankings.

---

# Recommended data model

Use stable IDs and versioned records. The following is a logical model; exact collection names should be aligned with the existing app before implementation.

| Entity | Suggested key fields |
|---|---|
| User profile | uid, displayName, role, preferences, createdAt |
| Planner settings | uid, availableSlots, studyDays, goals, examDate |
| Planner task | taskId, uid, subjectId, topicId, type, scheduledAt, status |
| Revision record | revisionId, uid, questionId/topicId, reviewedAt, recallRating, nextDueAt |
| Mistake record | uid, questionId, lastWrongAt, wrongCount, resolvedAt |
| Bookmark | uid, questionId, folderId, createdAt |
| Revision note | noteId, uid, subjectId, topicId, questionId, body, updatedAt |
| Test definition | testId, title, sections, markingRules, duration, pausePolicy, version |
| Test attempt | attemptId, uid, testId, status, questionOrder, answers, reviewFlags, startedAt |
| Test result | attemptId, score, correct, incorrect, unanswered, duration, submittedAt |
| Analytics summary | uid, period, subjectStats, topicStats, studyMinutes |
| Content audit | changeId, actorUid, entityId, action, timestamp |

For Firestore, apply least-privilege rules. A student should only read/write their own private records. Admin operations and authoritative scoring should go through trusted backend functions with role checks.

## Security and integrity requirements

1. Never store passwords, Firebase ID tokens or refresh tokens in application-owned local storage.
2. Use Firebase Authentication SDK session handling.
3. Keep private student records scoped to the authenticated UID.
4. Validate test deadlines, scoring, coin awards and leaderboard writes in trusted backend code for competitive or controlled tests.
5. Use server timestamps for authoritative events.
6. Use idempotency keys for submissions and reward transactions.
7. Validate imported content on the server before publication.
8. Apply rate limits to login-sensitive, test-submission and admin endpoints.
9. Log admin changes without logging passwords or tokens.
10. Test Firestore rules with authenticated, unauthenticated and cross-user cases.

## Suggested implementation phases

### Phase 1 — Data and reliability foundation
- Review and document existing local/cloud data structures.
- Add schema versioning and migrations.
- Add robust local persistence and sync queue.
- Add account ownership and security-rule tests.
- Add test-attempt data model.

### Phase 2 — Smart revision
- Bookmarks, mistake list and topic notes.
- Revision history.
- Daily planner and timetable editor.
- Spaced repetition and due-review queue.
- Explainable automatic revision recommendations.

### Phase 3 — Advanced test engine
- Test configuration and question selection.
- Auto-save and recovery.
- Pause/resume policy.
- Section timers, marking and navigation palette.
- Submission, expiry and retake history.

### Phase 4 — Analytics
- Subject/topic statistics.
- Speed versus accuracy.
- Daily/weekly progress.
- Test comparison and improvement trends.
- Downloadable personal reports.

### Phase 5 — Administration
- Role-based admin dashboard.
- Question CRUD and CSV/XLSX import.
- Approval workflow.
- Test publishing and leaderboard moderation.

### Phase 6 — Polish and release
- Accessibility and responsive testing.
- Offline/online transition testing.
- Performance optimisation.
- Error recovery and observability.
- PWA cache/version migration.
- Security and regression testing.

## Minimum acceptance checklist

- A guest can practise offline without losing local progress.
- A signed-in student cannot access another student's private planner, notes, bookmarks or attempts.
- A planner never creates overlapping tasks and can reschedule missed work.
- A revision card receives a next-due date based on its recall rating.
- A weak-topic label shows the evidence and sample size behind it.
- A paused practice test resumes with answers and remaining time intact.
- Refreshing or briefly disconnecting during a test does not silently lose answers.
- A submitted attempt cannot be submitted twice or overwritten by a retake.
- Scoring matches the configured positive and negative marking rules.
- Analytics reconcile with stored attempts and disclose sample sizes.
- Admin-only operations are rejected by backend security even if a student modifies the frontend.
- Existing question IDs, saved mistakes and installed PWA behaviour remain compatible.

## Release principle

Deliver these capabilities incrementally behind feature flags where practical. Keep the current practice experience working throughout development. A feature should be marked complete only after implementation, security-rule validation, offline/online testing and regression testing—not merely because its UI has been added.
