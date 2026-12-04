# PSC Quiz Arena — Android-installable PWA

Mobile-first quiz app with sign-in, instant answer solutions, coins, question navigation, offline caching and an active-student leaderboard. The current question bank is preserved.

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
