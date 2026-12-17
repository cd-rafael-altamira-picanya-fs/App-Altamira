import { configuracionFirebaseAislada } from './firebase-aislamiento.js';
import { initializeApp } from "firebase/app";
import { initializeFirestore, memoryLocalCache, clearIndexedDbPersistence } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = import.meta.env.VITE_ALTAMIRA_FIREBASE_AISLADO === 'true' ? configuracionFirebaseAislada(import.meta.env) : {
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

// La caché persistente podía conservar fichas de menores y datos personales
// en IndexedDB del móvil después de cerrar sesión. Se limpia la copia local
// heredada cuando no hay otra pestaña usando Firestore y se continúa siempre
// con caché solo en memoria. No se elimina ni modifica ningún documento remoto.
const firestore = initializeFirestore(app, {
  localCache: memoryLocalCache()
});
// Inicia la limpieza sin bloquear la carga del módulo (el objetivo Vite incluye
// navegadores que no admiten top-level await). La instancia usa memoria desde el
// primer momento y nunca vuelve a persistir datos personales en IndexedDB.
clearIndexedDbPersistence(firestore).catch(error => {
  console.warn('No se pudo limpiar la caché Firestore heredada (puede haber otra pestaña abierta):', error?.code || error?.message || error);
});
export const db = firestore;
