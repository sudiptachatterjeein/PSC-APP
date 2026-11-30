# SSC Mock Tests (English, Physics, Environment, Chemistry, Biology, Geography) — deploy on Netlify

1. Go to https://app.netlify.com/drop and drag this whole folder (or the zip, unzipped) in. Done — you get a live link.
2. On Android: open the link in Chrome → menu → "Install app" / "Add to Home screen".

## Free cloud login + sync (optional, Firebase free plan)
1. https://console.firebase.google.com → Add project (disable Analytics).
2. Build → Authentication → Get started → enable **Email/Password** and **Google**.
3. Build → Firestore Database → Create (production mode), then Rules:
   rules_version = '2';
   service cloud.firestore { match /databases/{db}/documents {
     match /users/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; } } }
4. Project settings → Your apps → Web (</>) → copy the config into `config.js`.
5. Authentication → Settings → Authorized domains → add your Netlify domain.
6. Re-deploy. Profile tab now shows Sign in / Create account / Google.

Without Firebase the app still works: progress is saved on the device, and Profile → "Download backup" / "Restore" moves data between devices.
