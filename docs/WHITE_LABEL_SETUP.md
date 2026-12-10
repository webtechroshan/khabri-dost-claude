# Setting up a new news site from this code

This code runs any Hindi news site, the way one WordPress theme runs many blogs. Each site gets **its own copy** of
the code, its own hosting and its own Firebase project. (One install serving many sites is not supported.)

Nothing about a particular site lives in the code: the name, logo and colours are set in the newsroom, and the
address and owners are deploy settings.

## What the hosting must have

- **Node.js 22 or newer** that runs a long-lived app (`npm start`, or the entry file `app.mjs`).
  Hostinger Business/Cloud "Node.js Web App", any VPS, Render, Railway and similar all work.
- **A disk that keeps files** between restarts and redeploys. Uploaded photos and e-paper PDFs are stored in the
  folder named by `UPLOAD_DIR` and served at `/uploads`.
- **Shared PHP hosting will not work** (no Node.js process).

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com> and **Add project** (Google Analytics is optional).
2. **Build → Firestore Database → Create database** (production mode, a region near your readers). Note the
   database ID shown at the top: `(default)` or a named one.
3. **Build → Authentication → Get started → Sign-in method → Google → Enable.** Optionally also
   **Email/Password** for staff who do not use Google.
4. **Authentication → Settings → Authorized domains → Add domain**: your site's domain (for example `example.com`).
5. **Project settings (gear) → General → Your apps → Web (`</>`)**: register an app and copy its config.

## 2. Point this copy at the new project

Open `firebase-applet-config.json` and replace the values with the ones from step 1.5:

```json
{
  "projectId": "your-project-id",
  "appId": "1:…:web:…",
  "apiKey": "…",
  "authDomain": "your-project-id.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "your-project-id.firebasestorage.app",
  "messagingSenderId": "…",
  "measurementId": "",
  "oAuthClientId": "",
  "recaptchaSiteKey": ""
}
```

These are public identifiers (every visitor's browser sees them), not secrets. Firestore rules are what protect the
data. Never put a service-account key or any password in this file or in the newsroom settings.

## 3. Deploy settings (environment variables)

Set these on the host (Hostinger: **Node.js app → Environment variables**; a VPS: `/etc/<site>/env`, see
`docs/DEPLOYMENT.md`; on your own computer: a `.env` file, see `.env.example`).

| Name | Example | What it does |
|---|---|---|
| `SITE_URL` | `https://example.com` | **Required.** The public address, used in canonical links, sitemaps and RSS. The server refuses to start in production without it. |
| `OWNER_EMAILS` | `me@gmail.com, partner@gmail.com` | **Required.** Google accounts with full owner access. Everyone else is invited later in Newsroom → Users & roles. |
| `UPLOAD_DIR` | `/home/u123/uploads` | Folder on the lasting disk for uploaded images and PDFs. |
| `FIREBASE_SERVICE_ACCOUNT_FILE` | `/home/u123/secret/sa.json` | Optional: publishes scheduled stories on time even when nobody has the newsroom open. Firebase console → Project settings → Service accounts → Generate new private key. Keep the file **outside** the site folder. It is used for nothing else. |
| `GEMINI_API_KEY` | | Optional: AI suggestions in the article editor. |

`OWNER_EMAILS` is used in three places, so it must be set **before the build** as well as for the running server:

- the server reads it while it runs;
- `npm run build` copies it into the browser app (so set it in the host's environment variables before building);
- `npm run deploy:firestore` writes it into the security rules (step 4).

To change the owners later: change `OWNER_EMAILS`, rebuild and restart, and run `npm run deploy:firestore` again.

## 4. Deploy the security rules and indexes

From your computer, in this folder (needs Node.js and a one-time `npx firebase login` with the Google account that
owns the Firebase project):

```bash
npm ci
OWNER_EMAILS="me@gmail.com" npm run deploy:firestore
```

On Windows PowerShell: `$env:OWNER_EMAILS="me@gmail.com"; npm run deploy:firestore`. The script refuses to deploy
rules without owners, and it never changes `firestore.rules` itself (the copy in git has an empty owner list).

## 5. Build, start and sign in

1. On the host: `npm ci`, then `npm run build`, then start with `npm start` (Hostinger: entry file `app.mjs`,
   build command `npm run build`).
2. Point the domain's DNS at the host (an `A` record for `example.com`, and `www` as a `CNAME` or redirect), and turn
   on HTTPS (Let's Encrypt; Hostinger does this from hPanel).
3. Open `https://example.com/admin` and sign in with Google using an owner address.
4. While the site has no name, an administrator sees **Set up your site** at the top of the newsroom: site name
   (Hindi and English), logo, favicon, brand colour and contact email. Save it (or press **Later** to do it in
   **Settings → General → Branding**). Then set categories and the rest of the settings.

## 6. Backups

- **Uploads**: copy the `UPLOAD_DIR` folder regularly (for example a nightly `tar` or the host's backup tool).
  The articles only link to these files; losing the folder loses the photos.
- **Firestore**: Firebase console → Firestore → **Backups** (scheduled backups) or `gcloud firestore export`.
- **Settings**: Newsroom → Backup downloads the settings as a file you can import into another copy.

## Checklist for a new site

- [ ] New Firebase project, Firestore database, Google sign-in on, domain authorised
- [ ] `firebase-applet-config.json` replaced
- [ ] `SITE_URL`, `OWNER_EMAILS`, `UPLOAD_DIR` set on the host before the build
- [ ] `npm run deploy:firestore` run with the same `OWNER_EMAILS`
- [ ] Site built and started; DNS and HTTPS working
- [ ] Signed in at `/admin`; site name, logo and colour set
- [ ] Backups of the uploads folder scheduled
