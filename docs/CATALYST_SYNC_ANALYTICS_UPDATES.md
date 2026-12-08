# Catalyst: cloud sync, analytics and PWA updates

## What this change adds

- A Firestore snapshot listener for the signed-in user's existing `users/{uid}` progress document. Updates made on another signed-in device are merged into the current local progress without requiring a manual sign-out/sign-in.
- A serialized cloud-write queue so rapid saves from one browser are sent in order.
- Answer-log merge identity now includes timestamp, question ID and correctness, reducing accidental collisions when two answers are recorded in the same millisecond.
- Progress analytics now includes a seven-day answer activity chart, weekly accuracy and topic accuracy ranked weakest-first. Topic insights require at least five recorded answers.
- The service-worker cache version is bumped to `psc-quiz-arena-v57`. New workers wait until the user selects **Update now**, avoiding an automatic app reload in the middle of a practice test. The app checks for updates when opened and when it returns to the foreground.

## Cross-device use

1. Deploy the same HTTPS app URL for desktop and Android PWA.
2. Sign in with the same Firebase account on both devices.
3. Keep Firestore enabled and retain the existing per-user rule for `users/{uid}`:

   `allow read, write: if request.auth != null && request.auth.uid == uid;`

4. When either device is online, saves are uploaded and incoming cloud snapshots are merged into local progress. Offline practice remains local until the app reconnects and saves again.

The app currently stores a user's progress as one JSON value in one Firestore document. This update improves live merging, but it is not a fully transactional, event-sourced sync engine. For heavy concurrent use, very large histories or guaranteed conflict-free coin accounting, the next architectural step is to store answer events and reward transactions as separate Firestore records and calculate balances in trusted Cloud Functions. Do not treat client-side coin totals or leaderboard scores as tamper-proof.

## Automatic deployment from GitHub

The service worker can only fetch files that have been deployed to the app's HTTPS hosting provider. A GitHub commit alone does not publish files to Netlify or another host.

For a Netlify deployment:
1. Open Netlify and choose **Add new site → Import an existing project**.
2. Connect GitHub and select `sudiptachatterjeein/PSC-APP`.
3. Set the publish directory to the repository root (no build command is required for this static app).
4. Deploy once. Thereafter, pushes to the connected production branch trigger a new deployment.
5. Keep the production URL and Firebase Authorized Domains unchanged.

After the host publishes a commit, installed PWAs detect the new service-worker version. The user taps **Update now**; the app activates the new worker and reloads. If your production host is not Netlify, configure its equivalent GitHub-connected automatic deployment. No hosting credentials or secrets are stored in this repository.

## Verification checklist

- Test the same account in desktop Chrome and Android Chrome-installed PWA.
- Answer questions on desktop; confirm Android receives the merged progress after the cloud snapshot arrives.
- Repeat in the opposite direction.
- Go offline, practise, reconnect, save, and verify the other device receives the new answers.
- Publish a harmless app-shell change; confirm the PWA displays the update prompt and updates after tapping it.
- Start a test while an update is waiting; verify no forced reload occurs until the user chooses to update.
