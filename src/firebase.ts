import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  type Auth,
} from "firebase/auth";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCeZ9qZaPw_U9gB4d3flIUpCc92kiWF7Ag",
  authDomain: "sportbuddy-dd084.firebaseapp.com",
  projectId: "sportbuddy-dd084",
  storageBucket: "sportbuddy-dd084.firebasestorage.app",
  messagingSenderId: "890029285940",
  appId: "1:890029285940:web:d6106d8a5da872b1e1e061",
  measurementId: "G-4K3LX3CGF0"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(Boolean);

const app = initializeApp(firebaseConfig);

function createAuth(): Auth {
  try {
    // Gunakan persistence eksplisit tanpa popupRedirectResolver agar stabil di Android WebView (Capacitor)
    return initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    });
  } catch {
    return getAuth(app);
  }
}

export const auth = createAuth();

const INVISIBLE_CHARS_RE = /[\u200B-\u200D\uFEFF]/g;

/**
 * Normalizes an email string entered on mobile or desktop keyboards.
 */
export function normalizeEmail(value: string): string {
  return value
    .replace(INVISIBLE_CHARS_RE, "")
    .replace(/\u00A0/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Normalizes a password string by removing invisible zero-width characters
 * and accidental leading/trailing spaces from mobile IME/autocomplete.
 */
export function normalizePassword(value: string): string {
  return value
    .replace(INVISIBLE_CHARS_RE, "")
    .replace(/\u00A0/g, " ")
    .trim();
}

/**
 * Validates basic email syntax before calling Firebase Auth.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function getFirebaseAuthErrorMessage(err: unknown, fallback: string): string {
  const error = err as { code?: string; message?: string } | null;
  const code = error?.code ?? "";
  const message = error?.message ?? "";

  if (
    code.startsWith("auth/requests-from-referer") ||
    message.toLowerCase().includes("referer")
  ) {
    return "Domain aplikasi diblokir oleh pembatasan API Key Firebase (cek Google Cloud Console).";
  }

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email atau password salah, atau akun belum terdaftar.";
    case "auth/email-already-in-use":
      return "Email sudah terdaftar. Silakan langsung login.";
    case "auth/invalid-email":
      return "Format email tidak valid.";
    case "auth/missing-email":
      return "Email harus diisi.";
    case "auth/missing-password":
      return "Password harus diisi.";
    case "auth/weak-password":
      return "Password terlalu lemah (minimal 6 karakter).";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan gagal, coba lagi beberapa menit lagi.";
    case "auth/network-request-failed":
      return "Tidak ada koneksi internet atau koneksi ke server Firebase terputus.";
    case "auth/operation-not-allowed":
      return "Login Email/Password belum diaktifkan di Firebase Console.";
    case "auth/invalid-api-key":
      return "API key Firebase salah, cek file src/firebase.ts.";
    case "auth/unauthorized-domain":
      return "Domain belum diizinkan di Firebase Console (Authorized domains).";
    case "auth/user-disabled":
      return "Akun ini telah dinonaktifkan.";
    case "auth/internal-error":
      return "Terjadi gangguan pada layanan autentikasi Firebase. Coba lagi beberapa saat.";
    default:
      return `${fallback}: ${code || message || "Terjadi kesalahan"}`;
  }
}