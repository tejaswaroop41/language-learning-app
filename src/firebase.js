// src/firebase.js
// Firebase initialization (modular SDK). Exports auth, googleProvider and db for use across the app.

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// This configuration matches your 'new-lan-360b7' project.
const firebaseConfig = {
  apiKey: "AIzaSyAad8CBZSEYSUVGciO94Xj39JrSzOzb-J8",
  authDomain: "new-lan-360b7.firebaseapp.com",
  projectId: "new-lan-360b7",
  storageBucket: "new-lan-360b7.appspot.com",
  messagingSenderId: "734770880681",
  appId: "1:734770880681:web:53680c304b9388a5e049b8",
  measurementId: "G-0B3C9KND72"
};

const app = initializeApp(firebaseConfig);

// Only initialize analytics in the browser (avoid errors in non-browser envs)
try {
  if (typeof window !== "undefined") {
    // Call without assigning to avoid no-unused-vars warning
    getAnalytics(app);
  }
} catch (e) {
  // ignore analytics init errors (e.g., in tests or non-browser environments)
  // eslint-disable-next-line no-console
  console.debug("Firebase analytics not initialized:", e?.message || e);
}

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

// Enable offline persistence for Firestore.
// This will cache data and reduce "client is offline" warnings.
try {
  enableIndexedDbPersistence(db)
    .catch((err) => {
      if (err.code === 'failed-precondition') {
        // Multiple tabs open, persistence can only be enabled in one.
        console.warn('Firestore persistence failed: multiple tabs open.');
      } else if (err.code === 'unimplemented') {
        // The current browser does not support all of the features required
        console.warn('Firestore persistence not available in this browser.');
      }
    });
} catch (e) {
  console.error("Failed to enable Firestore persistence:", e);
}


export default app;