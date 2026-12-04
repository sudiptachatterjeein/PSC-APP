# PSC Quiz Arena — deployment guide

A mobile-friendly quiz app with mandatory sign-in, instant answer feedback, coin rewards, daily streaks and an active-student leaderboard. The question bank currently contains 7,500 questions.

## Deploy
1. Open https://app.netlify.com/drop and drag the unzipped project folder into Netlify.
2. On Android, open the deployed URL in Chrome and choose **Install app** / **Add to Home screen**.

## Firebase setup (required for login and live leaderboard)
Firebase settings are already present in `config.js`. In the Firebase Console for that project:

1. **Authentication → Sign-in method**: enable **Email/Password** and **Google**.
2. **Authentication → Settings → Authorized domains**: add your deployed Netlify domain.
3. **Firestore Database**: create the database if it does not already exist.
4. Set Firestore rules to the following. User progress is private to its owner; signed-in users can read leaderboard entries, but can write only their own entry.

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

5. Redeploy the folder. The app requires sign-in before showing the quiz dashboard.

## Rewards and solutions
- Correct answer: **5 coins**. Any attempted answer: **1 coin**. Coins are awarded once per question attempt.
- Daily practice streak increments when the user practises on a new calendar day.
- The leaderboard shows students active in the last 7 days, ranked by coins.
- The current `questions.json` contains the correct option but no written explanations. If an individual question later includes an `explanation` (or `exp`) field, the app displays it. Otherwise, the app displays the verified correct option and clearly indicates that a written explanation has not yet been supplied.

## Offline / privacy notes
Quiz data is saved locally and synced to the signed-in user's Firestore document. The leaderboard displays the student's chosen profile name (or email prefix) and learning statistics.
