# PRAVAH 2026 — Noir Event Registration Site

A dark, cinematic, noir-inspired registration website for a college fest, built with HTML5, CSS3, vanilla ES6, Bootstrap 5, and GSAP. All visuals, silhouettes, and voice styling are original — nothing here reproduces copyrighted Max Payne artwork, audio, or trademarks; it's simply inspired by the noir-detective genre.

## Folder structure

```
pravah/
├── index.html          Main site: hero, events, registration, about, contact
├── admin.html           Password-protected admin dashboard
├── css/
│   ├── style.css         Design system + all site styling/animations
│   └── admin.css         Admin-only styling
├── js/
│   ├── firebase-config.js  Firebase setup switch + instructions
│   ├── data.js             Storage abstraction (localStorage ⇄ Firestore)
│   ├── main.js             Site interactions, FX, narrator, registration
│   └── admin.js            Admin dashboard logic
├── assets/               Put an ambient rain/music loop here (optional)
└── README.md
```

## Running it locally

No build step needed — it's static HTML/CSS/JS. From the `pravah` folder:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

(Opening `index.html` directly by double-clicking mostly works too, but a local server avoids any browser restrictions on `fetch`/module imports.)

## Data storage — works out of the box

By default, registrations are saved to the browser's **localStorage**, so you can demo and test the whole flow — including duplicate detection and the admin dashboard — with zero setup.

### Switching to Firebase Firestore (recommended before your event goes live)

Open `js/firebase-config.js` and follow the numbered steps in the comments:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Firestore Database** and **Authentication → Email/Password**.
3. Copy your web app's config into `window.FIREBASE_CONFIG`.
4. Set `window.FIREBASE_ENABLED = true`.
5. Add the Firebase SDK `<script type="module">` snippet (given in the file) to `index.html` and `admin.html`, above the other app scripts.
6. Add the sample Firestore security rule from the same file so only authenticated admins can read/update/delete records, while anyone can submit a new registration.

The `js/data.js` layer already switches between Firestore and localStorage automatically — no other code needs to change.

## Admin dashboard

Go to `admin.html`. The default password is:

```
pravah2026
```

Change it in `js/firebase-config.js` (`window.LOCAL_ADMIN_PASSWORD`) before sharing the site. This client-side password is fine for a small fest/demo, but a client-side password can be read from the page source — for real production security, switch to Firebase Authentication instead (create an admin user in the Firebase console and gate `admin.html` behind `signInWithEmailAndPassword`).

Dashboard features:
- Live stats: total registrations, today's registrations, active events, top event, per-event counts
- Search across name / roll number / email / phone / college
- Filter by event, sort by date or name
- Edit or delete any registration
- Export the currently filtered/sorted view to **CSV** or **Excel (.xlsx)**

## Narrator voice

The "noir narrator" uses the browser's built-in `SpeechSynthesis` API with a lowered pitch and slower rate — it is **not** a recording or impersonation of any actor. It speaks short original lines on hover of key buttons, while typing in forms, and after successful registration. It respects the mute/unmute toggle in the navbar (muted state is not persisted across reloads by design, so the fest's default experience is intentional each visit; add `localStorage` if you'd like it to persist).

## Background music

There's an `<audio>` element wired to the music toggle in the navbar, pointed at `assets/ambient-rain-loop.mp3`. No audio file is bundled (to keep this original and license-clean) — drop your own royalty-free ambient rain/synth loop at that path, or update the `src` in `index.html`. Music is **off by default**, as requested.

## Deploying

**Firebase Hosting** (matches the requested tech stack):

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # choose the pravah/ folder as your public directory
firebase deploy
```

Any static host (Netlify, Vercel, GitHub Pages) also works unchanged since there's no build step.

## Customizing events

Edit the `EVENTS` array at the top of `js/main.js` — each entry controls the card shown on the site. Keep the `EVENT_NAMES` map in `js/admin.js` in sync (same event `id`s) so the admin dashboard labels match.

## Accessibility & performance notes

- Respects `prefers-reduced-motion` (rain, grain, and reveal animations are disabled/instant).
- All interactive elements have visible focus states and semantic labels.
- Rain/cursor-trail canvases are lightweight and cursor trail is skipped on touch devices.
- Fonts are loaded with `preconnect`; icons via CDN. For best Lighthouse scores in production, consider self-hosting fonts/icons and adding a CDN cache policy.
