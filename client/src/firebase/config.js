import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if credentials are configure
const isConfigComplete = !!(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.authDomain
);

let app;
let auth;
let db;
let storage;
let useFirebaseMock = true;

if (isConfigComplete) {
    try {
        app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
        auth = getAuth(app);
        db = getFirestore(app);
        storage = getStorage(app);
        useFirebaseMock = false;
        console.log('Firebase initialized successfully connection.');
    } catch (error) {
        console.warn('Firebase initialization error. Redirecting to Local Storage Mock driver.', error);
    }
} else {
    console.log('Firebase configuration is incomplete. Standing up Local Storage Mock driver.');
}

export { auth, db, storage, useFirebaseMock };
