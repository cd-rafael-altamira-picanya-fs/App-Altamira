import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCDfoAPiOkmfc8mNr2UtKBRvona-EqxHwE",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "cd-rafael-altamira-picanya-fs.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "cd-rafael-altamira-picanya-fs",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "cd-rafael-altamira-picanya-fs.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "468344504693",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:468344504693:web:6d6653c66382e5ded8d33c",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-V4R52P7DZF"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});
