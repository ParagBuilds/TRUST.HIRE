/**
 * Firebase configuration placeholder for TrustHire.
 *
 * Firebase will be integrated progressively in upcoming modules
 * (Authentication, Firestore offer verification records, etc.).
 *
 * When ready:
 * 1. Install firebase: `npm install firebase`
 * 2. Copy `.env.example` to `.env` and populate your Firebase credentials.
 * 3. Initialize `initializeApp(firebaseConfig)` here.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId,
)
