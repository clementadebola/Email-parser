import { create } from 'zustand';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  username: string;
  photoURL?: string;
  createdAt?: string;
  
  // ─── Functional Automation Integrations ───
  emailConnected: boolean;
  zohoEmail?: string;
  sheetsConnected: boolean;
  spreadsheetId?: string;
  customExtractionRules?: string;
  connectedEmailProvider?: string | null;
  connectedSheetsProvider?: string | null;
  
  // ─── Live Analytics ───
  metrics: {
    receivedCount: number;
    pushedCount: number;
    pendingReviewCount: number;
  };
}

interface AuthState {
  setUser: (user: User | null) => void;
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  initialize: () => () => void;
  signUp: (email: string, password: string, fullName: string, username: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  syncPipeline: (uid: string) => Promise<number>;
  updateExtractionRules: (rules: string) => Promise<void>;
  updateProfileDetails: (fullName: string, username: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => {
  let unsubscribeProfileListener: (() => void) | null = null;

  return {
    user: null,
    profile: null,
    isLoading: false,
    isInitialized: false,
    error: null,

    setUser: (user) => set({ user }),

    initialize: () => {
      if (typeof window === "undefined" || !auth) return () => {};

      const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
        // Clear out any stale listener states
        if (unsubscribeProfileListener) {
          unsubscribeProfileListener();
          unsubscribeProfileListener = null;
        }

        if (currentUser) {
          set({ user: currentUser });

          // ✅ UPGRADE: Listen to profile updates natively in real time
          if (db) {
            unsubscribeProfileListener = onSnapshot(
              doc(db, 'users', currentUser.uid),
              (docSnap) => {
                if (docSnap.exists()) {
                  set({ profile: docSnap.data() as UserProfile, isInitialized: true });
                } else {
                  set({ profile: null, isInitialized: true });
                }
              },
              (err) => {
                console.error("Profile real-time subscription broke:", err);
                set({ isInitialized: true });
              }
            );
          } else {
            set({ isInitialized: true });
          }
        } else {
          set({ user: null, profile: null, isInitialized: true });
        }
      });

      // Master cleanup tracking signature
      return () => {
        if (unsubscribeAuth) unsubscribeAuth();
        if (unsubscribeProfileListener) unsubscribeProfileListener();
      };
    },

    syncPipeline: async (uid: string) => {
      set({ isLoading: true, error: null });
      try {
        const response = await fetch("/api/pipeline/process", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Sync pipeline error response.");

        set({ isLoading: false });
        return data.processed ?? 0;
      } catch (e: any) {
        set({ error: e.message, isLoading: false });
        throw e;
      }
    },

    updateExtractionRules: async (rules: string) => {
      const currentProfile = get().profile;
      const currentUser = get().user;
      if (!currentUser || !currentProfile || !db) return;

      const docRef = doc(db, 'users', currentUser.uid);
      await setDoc(docRef, { customExtractionRules: rules }, { merge: true });
    },

    updateProfileDetails: async (fullName: string, username: string) => {
      const currentProfile = get().profile;
      const currentUser = get().user;
      if (!currentUser || !currentProfile || !db || !auth.currentUser) return;

      await updateProfile(auth.currentUser, { displayName: fullName });
      const docRef = doc(db, 'users', currentUser.uid);
      const updatedData = { displayName: fullName, username: username.toLowerCase() };
      
      await setDoc(docRef, updatedData, { merge: true });
    },

    signUp: async (email, password, fullName, username) => {
      if (!auth || !db) throw new Error("Firebase services are uninitialized.");
      set({ isLoading: true, error: null });
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: fullName });

        const profile: UserProfile = {
          uid: cred.user.uid,
          displayName: fullName,
          email,
          username: username.toLowerCase(),
          createdAt: new Date().toISOString(),
          emailConnected: false,
          sheetsConnected: false,
          metrics: { receivedCount: 0, pushedCount: 0, pendingReviewCount: 0 },
        };

        await setDoc(doc(db, 'users', cred.user.uid), profile);
        set({ user: cred.user, isLoading: false });
      } catch (e: any) {
        set({ error: e.message, isLoading: false });
        throw e;
      }
    },

    signIn: async (email, password) => {
      if (!auth) throw new Error("Firebase Auth is uninitialized.");
      set({ isLoading: true, error: null });
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        set({ user: cred.user, isLoading: false });
      } catch (e: any) {
        const msg = e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password' ? 'Invalid email or password.' : e.message;
        set({ error: msg, isLoading: false });
        throw e;
      }
    },

    logout: async () => {
      if (!auth) return;
      set({ isLoading: true });
      await signOut(auth);
      if (unsubscribeProfileListener) {
        unsubscribeProfileListener();
        unsubscribeProfileListener = null;
      }
      set({ user: null, profile: null, isLoading: false });
    },

    clearError: () => set({ error: null }),
  };
});