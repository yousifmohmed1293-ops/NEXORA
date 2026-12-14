
import api from "./apiClient.js";

// التحقق من صلاحية المالك من الخادم
export async function verifyAdminAccess() {
  const result = await api.get("/admin/verify");

  if (!result.success || result.isOwner !== true) {
    throw new Error("هذه الصفحة مخصصة لمالك الموقع فقط.");
  }

  return result;
}

// المستخدمون
export async function getAdminUsers() {
  return api.get("/admin/users");
}

export async function manageUser(uid, action) {
  if (!uid || !["suspend", "activate"].includes(action)) {
    throw new Error("بيانات المستخدم أو العملية غير صحيحة.");
  }

  return api.patch("/admin/user-manage", { uid, action });
}

export async function adjustUserPoints(uid, points, reason) {
  if (!uid || !Number.isSafeInteger(points) || points === 0) {
    throw new Error("بيانات تعديل النقاط غير صحيحة.");
  }

  return api.post("/admin/adjust-points", {
    uid,
    points,
    reason: reason || "تعديل بواسطة المالك"
  });
}

// طلبات شراء النقاط
export async function getPointsOrders() {
  return api.get("/points/orders");
}

export async function reviewPointsOrder(orderId, decision) {
  if (!orderId || !["approve", "reject"].includes(decision)) {
    throw new Error("بيانات مراجعة الطلب غير صحيحة.");
  }

  return api.post("/points/review", { orderId, decision });
}

// باقات النقاط
export async function getPointsPackages() {
  return api.get("/points/packages");
}

export async function savePointsPackages(packages) {
  if (!Array.isArray(packages)) {
    throw new Error("قائمة الباقات غير صحيحة.");
  }

  return api.put("/points/packages", { packages });
}

// الاشتراكات
export async function getSubscriptionRequests() {
  return api.get("/admin/subscription-requests");
}

export async function reviewSubscription(requestId, action) {
  if (!requestId || !["approve", "reject"].includes(action)) {
    throw new Error("بيانات مراجعة الاشتراك غير صحيحة.");
  }

  return api.post("/subscriptions/review", { requestId, action });
}

export async function getSubscriptionPlans() {
  return api.get("/admin/plans");
}

export async function saveSubscriptionPlans(plans) {
  if (!Array.isArray(plans)) {
    throw new Error("قائمة الاشتراكات غير صحيحة.");
  }

  return api.put("/admin/plans", { plans });
}

// إعدادات الموقع
export async function getAdminSettings() {
  return api.get("/admin/settings");
}

export async function saveAdminSettings(settings) {
  return api.put("/admin/settings", settings);
}

export async function getAdminAudit() {
  return api.get("/admin/audit");
}

// أكواد التفعيل
export async function getActivationCodes() {
  return api.get("/codes");
}

export async function createActivationCodes(settings) {
  return api.post("/codes", settings);
}

export async function manageActivationCode(codeId, action) {
  if (!codeId || !["enable", "disable", "revoke"].includes(action)) {
    throw new Error("بيانات إدارة الكود غير صحيحة.");
  }

  return api.patch("/codes/manage", { codeId, action });
}

// الأدوات
export async function getAdminTools() {
  return api.get("/admin/tools");
}

export async function saveAdminTools(tools) {
  if (!Array.isArray(tools)) {
    throw new Error("قائمة الأدوات غير صحيحة.");
  }

  return api.put("/admin/tools", { tools });
}

// طرق الدفع
export async function getPaymentSettings() {
  return api.get("/admin/payment-settings");
}

export async function savePaymentSettings(methods) {
  if (!Array.isArray(methods)) {
    throw new Error("قائمة طرق الدفع غير صحيحة.");
  }

  return api.put("/admin/payment-settings", { methods });
}

// الهوية البصرية
export async function getBranding() {
  return api.get("/admin/branding");
}

export async function saveBranding(branding) {
  return api.put("/admin/branding", branding);
}
