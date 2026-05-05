import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp } from 'firebase/app';
import { getAuth, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

// @ts-ignore — getReactNativePersistence exists in RN bundle, but TS definitions are incomplete
import { getReactNativePersistence } from 'firebase/auth';

// === ИСПРАВЛЕННЫЙ ИМПОРТ ===

function getRequiredEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env ${name}. Create a .env file (see .env.example).`);
  }
  return value;
}

export function getFirebaseApp() {
  if (getApps().length) return getApps()[0]!;

  const firebaseConfig = {
    apiKey: getRequiredEnv('EXPO_PUBLIC_FIREBASE_API_KEY'),
    authDomain: getRequiredEnv('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
    projectId: getRequiredEnv('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
    storageBucket: getRequiredEnv('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: getRequiredEnv('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
    appId: getRequiredEnv('EXPO_PUBLIC_FIREBASE_APP_ID'),
  };

  return initializeApp(firebaseConfig);
}

export const firebaseApp = getFirebaseApp();

// === ИСПРАВЛЕННАЯ ИНИЦИАЛИЗАЦИЯ AUTH ===
export const firebaseAuth = Platform.OS === 'web'
  ? getAuth(firebaseApp)
  : initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(AsyncStorage),
    });

export const firestore = getFirestore(firebaseApp);
