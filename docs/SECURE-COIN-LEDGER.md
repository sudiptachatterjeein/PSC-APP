# Catalyst secure coin ledger and sync

## What changed

- First answers are submitted to the authenticated Netlify function. The server checks the selected option against the private Firestore `questionKeys` collection.
- Every first attempt is stored under `users/{uid}/questionAttempts/{questionHash}`; a correct first attempt creates one immutable transaction under `users/{uid}/coinLedger/{questionHash}` and updates `users/{uid}/private/coinAccount`.
- Repeated submissions cannot award a second reward. The browser's coin display reads its balance and lifetime totals from the server account.
- The leaderboard collection is read-only to clients. The existing verified mock-exam submission function writes best scores using the Firebase Admin SDK.
- Sync retries now use exponential backoff, and tab-hide sync runs only when there are unsynced changes.

## Required one-time setup

The code is committed, but secure rewards will not work until the answer keys are imported and the backend/rules are deployed.

1. Confirm the Netlify site serving this app deploys the `netlify/functions/catalyst-api.js` function. The browser calls `/.netlify/functions/catalyst-api`.
2. In Netlify environment variables, configure `FIREBASE_SERVICE_ACCOUNT_JSON` with a Firebase service-account JSON for project `psc1-bebd7`. Keep it server-side only; never commit it to GitHub or put it in `config.js`.
3. On a trusted machine, install dependencies with `npm install`. Set `GOOGLE_APPLICATION_CREDENTIALS` to a service-account JSON file (or set `FIREBASE_SERVICE_ACCOUNT_JSON` in the shell).
4. Import private answer keys from the repository's published question packs:
   - `npm run import:question-keys`
5. Preview the legacy data migration first:
   - `npm run migrate:legacy-coins`
   - If the preview is correct, run `npm run migrate:legacy-coins -- --apply`
   This imports existing account balances as a labelled legacy opening balance and marks previously attempted question IDs so they cannot earn a second first-attempt reward. Run this before users open the new build and overwrite their old synced state.
6. Deploy Firestore rules with `firebase deploy --only firestore:rules`, then deploy the Netlify site/functions.

## Important migration notes

- The question-key importer reads the exact question packs listed in `packs.json`. If a new pack is added later, rerun the importer.
- Legacy coin balances were previously stored in client-synced progress. The migration preserves those values as a one-time opening balance; they are not retroactively server-verified.
- The question attempt/ledger collections are server-write-only. Admin SDK functions bypass Firestore client rules.
- If this project is hosted only on Cloudflare Workers or Vercel and not Netlify, the `/.netlify/functions/catalyst-api` route must be deployed/proxied there before the client can use the secure endpoints.
- Do not disable the old Firestore rules until the new rules have been deployed and the Netlify function has its service-account permission.
