
import api from "./apiClient.js";

// بيانات المستخدمين
export async function getAdminUsers() {
  return api.get("/admin/users");
}

// تعليق أو تفعيل حساب
export async function manageUser(uid, action) {
  if (!uid || !["suspend", "activate"].includes(action)) {
    throw new Error("بيانات المستخدم أو العملية غير صحيحة.");
  }

  return api.patch("/admin/user-manage", {
    uid,
    action
  });
}

// تعديل رصيد مستخدم
export async function adjustUserPoints(uid, amount, reason) {
  if (!uid || !Number.isInteger(amount) || amount === 0) {
    throw new Error("بيانات تعديل النقاط غير صحيحة.");
  }

  return api.post("/admin/adjust-points", {
    uid,
    amount,
    reason: reason || "تعديل بواسطة المالك"
  });
}

// طلبات شراء النقاط
export async function getPointsOrders() {
  return api.get("/points/orders");
}

// مراجعة طلب شراء نقاط
export async function reviewPointsOrder(orderId, action) {
  if (!orderId || !["approve", "reject"].includes(action)) {
    throw new Error("بيانات مراجعة الطلب غير صحيحة.");
  }

  return api.post("/points/review", {
    orderId,
    action
  });
}

// إدارة باقات النقاط
export async function savePointsPackages(packages) {
  if (!Array.isArray(packages)) {
    throw new Error("قائمة الباقات غير صحيحة.");
  }

  return api.put("/points/packages", { packages });
}

// طلبات الاشتراكات
export async function getSubscriptionRequests() {
  return api.get("/admin/subscription-requests");
}

// مراجعة الاشتراك
export async function reviewSubscription(requestId, action) {
  if (!requestId || !["approve", "reject"].includes(action)) {
    throw new Error("بيانات مراجعة الاشتراك غير صحيحة.");
  }

  return api.post("/subscriptions/review", {
    requestId,
    action
  });
}

// إعدادات الموقع
export async function getAdminSettings() {
  return api.get("/admin/settings");
}

export async function saveAdminSettings(settings) {
  return api.put("/admin/settings", settings);
}

// سجل الإدارة
export async function getAdminAudit() {
  return api.get("/admin/audit");
}
