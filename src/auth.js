
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import { auth, firebaseConfigured } from "./firebase";

function checkFirebase() {
  if (!firebaseConfigured || !auth) {
    throw new Error(
      "Firebase غير متصل حاليًا. نحتاج إعداد بيانات المشروع أولًا."
    );
  }
}

// إنشاء حساب جديد
export async function registerUser(email, password) {
  checkFirebase();

  const result = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  return result.user;
}

// تسجيل الدخول
export async function loginUser(email, password) {
  checkFirebase();

  const result = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  return result.user;
}

// تسجيل الخروج
export async function logoutUser() {
  checkFirebase();
  await signOut(auth);
}

// متابعة حالة تسجيل الدخول
export function subscribeToAuth(callback) {
  checkFirebase();
  return onAuthStateChanged(auth, callback);
}
