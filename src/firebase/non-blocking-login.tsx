
'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { getFirestore, doc, setDoc, writeBatch } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import fr from '@/locales/fr.json';
import en from '@/locales/en.json';
import { firebaseConfig } from './config';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { ALL_CARDS } from '@/lib/card-data';

const translations = { fr, en };

// This is a simplified solution. In a real app, you'd use a proper i18n library
// and get the language from a context or settings.
function getT() {
    if (typeof window !== 'undefined' && localStorage.getItem('language') === 'en') {
        return (key: keyof typeof en) => en[key] || key;
    }
    return (key: keyof typeof fr) => fr[key] || key;
}


/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  const t = getT();
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch((error) => {
    toast({
        variant: "destructive",
        title: t('loginError'),
        description: error.message,
      });
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export async function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<void> {
    const t = getT();

    // This is a workaround to get firestore instance here.
    let app;
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApp();
    }
    const db = getFirestore(app);

  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password)
  .then(userCredential => {
    // After user is created, create documents in Firestore
    const user = userCredential.user;
    
    const batch = writeBatch(db);

    // Set player profile, stats, and avatar
    const userDocRef = doc(db, "users", user.uid);
    batch.set(userDocRef, { id: user.uid, email: user.email });
    
    const playerStatsDocRef = doc(db, "player_stats", user.uid);
    batch.set(playerStatsDocRef, { 
        level: 1,
        xp: 0, 
        mana: 50, 
        coins: 50,
        lastFreePackClaimed: 0 // Initialize timestamp for daily pack
    });

    const avatarDocRef = doc(db, "users", user.uid, "avatar", "current");
    batch.set(avatarDocRef, { skinId: 'skin-default' });

    // We are not blocking on this, but we will catch potential errors
    batch.commit().catch(error => {
        console.error("Error creating user profile documents:", error);
         toast({
            variant: "destructive",
            title: "Profile Error",
            description: "Could not create your player profile.",
          });
    });

  })
  .catch((error) => {
    let errorMessage = error.message;
    if (error.code === 'auth/weak-password') {
        errorMessage = t('weakPassword');
    } else if (error.code === 'auth/email-already-in-use') {
        errorMessage = t('emailInUse');
    }
    toast({
        variant: "destructive",
        title: t('signupError'),
        description: errorMessage,
      });
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
    const t = getT();
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password).catch((error) => {
    let errorMessage = error.message;
    if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errorMessage = t('invalidCredentials');
    }
    toast({
        variant: "destructive",
        title: t('loginError'),
        description: errorMessage,
      });
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

    