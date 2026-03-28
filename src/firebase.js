// ============================================================
// TODO: PASTE YOUR FIREBASE CONFIG HERE
// Steps:
// 1. Go to https://console.firebase.google.com/
// 2. Create a new project (or select existing)
// 3. Go to Project Settings > General > Your Apps > Add Web App
// 4. Copy the firebaseConfig object and paste it below
// 5. Enable Google Sign-In: Authentication > Sign-in method > Google > Enable
// 6. Add your domain to Authorized Domains in Firebase Authentication settings
// ============================================================

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase using the compat SDK loaded from CDN in index.html
let firebaseApp;
let auth;

try {
  firebaseApp = window.firebase.initializeApp(firebaseConfig);
  auth = window.firebase.auth();
} catch (e) {
  console.error("Firebase initialization error:", e);
}

export const googleProvider = new window.firebase.auth.GoogleAuthProvider();
export { auth };
export default firebaseApp;
