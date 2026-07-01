/* ==========================================================================
   FIREBASE CONFIGURATION
   ==========================================================================
   PRAVAH ships with a working LOCAL data layer (localStorage) out of the box,
   so the site is fully functional without any setup — good for demos and
   local testing.

   To connect a REAL Firebase project (recommended before your event goes
   live, so registrations survive across devices/browsers):

   1. Go to https://console.firebase.google.com and create a project.
   2. Enable "Firestore Database" (start in production mode) and
      "Authentication" -> Sign-in method -> Email/Password (for the admin
      account only).
   3. Project settings -> General -> "Your apps" -> Web app -> copy the
      firebaseConfig object and paste the values below.
   4. Set FIREBASE_ENABLED to true.
   5. Add the Firebase SDK script tags to index.html / admin.html BEFORE
      this file:

      <script type="module">
        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
        import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
        import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
        window.__firebaseApp = initializeApp(window.FIREBASE_CONFIG);
        window.__firestoreDb = getFirestore(window.__firebaseApp);
        window.__firebaseAuth = getAuth(window.__firebaseApp);
        window.dispatchEvent(new Event("firebase-ready"));
      </script>

   6. Create a Firestore security rule that only allows admin (authenticated)
      writes to prevent tampering, e.g.:

      rules_version = '2';
      service cloud.firestore {
        match /databases/{database}/documents {
          match /registrations/{doc} {
            allow create: if true;               // public registration
            allow read, update, delete: if request.auth != null; // admin only
          }
        }
      }

   The data.js file already checks `window.FIREBASE_ENABLED` and will use
   Firestore automatically once it is switched on and the SDK is loaded.
   Until then, everything is stored safely in the browser's localStorage
   under the key "pravah_registrations".
   ========================================================================== */

window.FIREBASE_ENABLED = false; // flip to true once you've completed the steps above

window.FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Fallback admin password used ONLY by the local (non-Firebase) demo mode.
// Change this before sharing the site. For production, use Firebase Auth
// instead of a hardcoded password (see admin.js).
window.LOCAL_ADMIN_PASSWORD = "pravah2026";
