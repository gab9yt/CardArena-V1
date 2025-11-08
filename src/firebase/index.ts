'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, setPersistence, browserSessionPersistence, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  let app;
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }

  const auth = getAuth(app);
  // Set persistence to session.
  setPersistence(auth, browserSessionPersistence);

  return getSdks(app, auth);
}

export function getSdks(firebaseApp: FirebaseApp, auth: ReturnType<typeof getAuth>) {
  const firestore = getFirestore(firebaseApp);
  
  if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    // These have to be setup for the emulators to work
    // process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST = 'localhost';
    // try {
    //   connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    //   connectFirestoreEmulator(firestore, 'localhost', 8080);
    //   console.log('Firebase Emulators connected');
    // } catch (e) {
    //   console.error('Error connecting to Firebase Emulators:', e);
    // }
  }

  return {
    firebaseApp,
    auth,
    firestore: firestore
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';