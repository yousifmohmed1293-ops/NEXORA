
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";

import { db, firebaseConfigured } from "../firebase";

function checkDatabase() {
  if (!firebaseConfigured || !db) {
    throw new Error("Firebase غير متصل.");
  }
}

// إنشاء ملف المستخدم لأول مرة
export async function createUserProfile(user) {
  checkDatabase();

  if (!user?.uid) {
    throw new Error("بيانات المستخدم غير صحيحة.");
  }

  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    return snapshot.data();
  }

  const profile = {
    uid: user.uid,
    email: user.email || "",
    points: 0,
    createdAt: serverTimestamp(),
    status: "active"
  };

  await setDoc(userRef, profile);

  return profile;
}

// قراءة بيانات المستخدم
export async function getUserProfile(uid) {
  checkDatabase();

  if (!uid) {
    throw new Error("معرّف المستخدم غير موجود.");
  }

  const snapshot = await getDoc(doc(db, "users", uid));

  return snapshot.exists() ? snapshot.data() : null;
}
