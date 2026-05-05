import { create } from 'zustand';
import { onAuthStateChanged, signInAnonymously, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

import { firebaseAuth, firestore } from '@/lib/firebase';
import type { AvatarId, BoosterId, BusinessId, UserDoc } from '@/lib/types';

function makeSyncCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 8; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

const DEFAULT_DOC = (uid: string): UserDoc => ({
  uid,
  displayName: '',
  avatarId: 'a1',
  cash: 0,
  gems: 0,
  businesses: {},
  workers: {},
  booster: 'none',
  tutorialDone: false,
  score: 0,
  syncCode: makeSyncCode(),
});

function computeScore(doc: Pick<UserDoc, 'cash' | 'gems'>) {
  return Math.floor(doc.cash + doc.gems * 50);
}

type SessionState = {
  authUser: FirebaseUser | null;
  userDoc: UserDoc | null;
  ready: boolean;

  init: () => () => void;
  ensureSignedIn: () => Promise<void>;

  setProfile: (profile: { displayName: string; avatarId: AvatarId }) => Promise<void>;

  addCashLocal: (amount: number) => void;
  addGemsLocal: (amount: number) => void;
  buyBusinessLocal: (businessId: BusinessId, price: number) => boolean;
  hireWorkerLocal: (businessId: BusinessId, price: number) => boolean;
  setBoosterLocal: (booster: BoosterId) => void;
  markTutorialDone: () => Promise<void>;

  flushToCloud: () => Promise<void>;
};

export const useSession = create<SessionState>((set, get) => ({
  authUser: null,
  userDoc: null,
  ready: false,

  init: () => {
    const unsub = onAuthStateChanged(firebaseAuth, async (authUser) => {
      set({ authUser });
      if (!authUser) {
        set({ userDoc: null, ready: true });
        return;
      }

      const ref = doc(firestore, 'users', authUser.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        const base = DEFAULT_DOC(authUser.uid);
        await setDoc(ref, { ...base, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
        set({ userDoc: base, ready: true });
        return;
      }

      set({ userDoc: snap.data() as UserDoc, ready: true });
    });

    return unsub;
  },

  ensureSignedIn: async () => {
    if (firebaseAuth.currentUser) return;
    await signInAnonymously(firebaseAuth);
  },

  setProfile: async ({ displayName, avatarId }) => {
    const uid = get().authUser?.uid;
    if (!uid) return;

    const ref = doc(firestore, 'users', uid);
    await updateDoc(ref, {
      displayName,
      avatarId,
      updatedAt: serverTimestamp(),
    });

    const current = get().userDoc ?? DEFAULT_DOC(uid);
    set({
      userDoc: {
        ...current,
        displayName,
        avatarId,
      },
    });
  },

  addCashLocal: (amount) => {
    const doc = get().userDoc;
    if (!doc) return;
    const cash = Math.max(0, doc.cash + amount);
    const next = { ...doc, cash, score: computeScore({ cash, gems: doc.gems }) };
    set({ userDoc: next });
  },

  addGemsLocal: (amount) => {
    const doc = get().userDoc;
    if (!doc) return;
    const gems = Math.max(0, doc.gems + amount);
    const next = { ...doc, gems, score: computeScore({ cash: doc.cash, gems }) };
    set({ userDoc: next });
  },

  buyBusinessLocal: (businessId, price) => {
    const doc = get().userDoc;
    if (!doc) return false;
    if (doc.cash < price) return false;

    const prev = doc.businesses[businessId] ?? 0;
    const businesses = { ...doc.businesses, [businessId]: prev + 1 };
    const cash = doc.cash - price;
    set({ userDoc: { ...doc, businesses, cash, score: computeScore({ cash, gems: doc.gems }) } });
    return true;
  },

  hireWorkerLocal: (businessId, price) => {
    const doc = get().userDoc;
    if (!doc) return false;
    if (doc.cash < price) return false;

    const prev = doc.workers[businessId] ?? 0;
    const workers = { ...doc.workers, [businessId]: prev + 1 };
    const cash = doc.cash - price;
    set({ userDoc: { ...doc, workers, cash, score: computeScore({ cash, gems: doc.gems }) } });
    return true;
  },

  setBoosterLocal: (booster) => {
    const doc = get().userDoc;
    if (!doc) return;
    set({ userDoc: { ...doc, booster } });
  },

  markTutorialDone: async () => {
    const uid = get().authUser?.uid;
    const docState = get().userDoc;
    if (!uid || !docState) return;

    const ref = doc(firestore, 'users', uid);
    await updateDoc(ref, { tutorialDone: true, updatedAt: serverTimestamp() });
    set({ userDoc: { ...docState, tutorialDone: true } });
  },

  flushToCloud: async () => {
    const uid = get().authUser?.uid;
    const docState = get().userDoc;
    if (!uid || !docState) return;

    const ref = doc(firestore, 'users', uid);
    await updateDoc(ref, {
      cash: docState.cash,
      gems: docState.gems,
      businesses: docState.businesses,
      workers: docState.workers,
      booster: docState.booster,
      tutorialDone: docState.tutorialDone,
      score: docState.score,
      updatedAt: serverTimestamp(),
    });
  },
}));

