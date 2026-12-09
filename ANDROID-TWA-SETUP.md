# PSC Quiz Arena Android TWA

This project builds a signed Android Trusted Web Activity for:

- Package: `com.pscquizarena.app`
- Start URL: `https://psc-app.skilltest.workers.dev/`
- Signing alias: `psc-upload`

## Build

GitHub Actions workflow: **Build PSC Quiz Arena Android APK**.

Run it from **Actions → Build PSC Quiz Arena Android APK → Run workflow**. It restores the signing keystore from repository Actions secrets and uploads `PSC-Quiz-Arena-release.apk` as a workflow artifact.

Required repository Actions secrets:

- `KEYSTORE_BASE64`
- `KEYSTORE_PASSWORD`
- `KEY_ALIAS` (value: `psc-upload`)
- `KEY_PASSWORD`

Never commit the keystore or passwords to the repository.

## Digital Asset Links — required for full-screen TWA

The file `.well-known/assetlinks.json` is included in this repository. It must be publicly served at:

`https://psc-app.skilltest.workers.dev/.well-known/assetlinks.json`

The endpoint must return HTTP 200 with JSON content type and the exact package name and SHA-256 certificate fingerprint in that file. The web host currently serving the `workers.dev` site must deploy/serve this path; adding the file to this Git repository alone does not guarantee that a separately deployed Cloudflare Worker serves it.

Verify the URL in a browser before installing the APK. If the association file is not served correctly, Android may open the site in a Custom Tab instead of a verified full-screen TWA.

If the APK is later signed with a different certificate (for example, after enabling Google Play App Signing), update the fingerprint list with that certificate's SHA-256 fingerprint too.
