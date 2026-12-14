
import api from "./apiClient.js";

// جلب رصيد المستخدم
export async function getPointsBalance() {
  const result = await api.get("/points/balance");

  if (result.success === false) {
    throw new Error(result.message || "تعذر تحميل رصيد النقاط.");
  }

  return result;
}

// جلب سجل النقاط
export async function getPointsHistory() {
  const result = await api.get("/points/history");

  if (result.success === false) {
    throw new Error(result.message || "تعذر تحميل سجل النقاط.");
  }

  return result;
}

// جلب باقات النقاط المتاحة
export async function getPointsPackages() {
  const result = await api.get("/points/packages");

  if (result.success === false) {
    throw new Error(result.message || "تعذر تحميل الباقات.");
  }

  return result;
}

// جلب وسائل الدفع المفعّلة
export async function getPaymentMethods() {
  const result = await api.get("/payment-methods");

  if (result.success === false) {
    throw new Error(result.message || "تعذر تحميل وسائل الدفع.");
  }

  return result;
}

// إرسال طلب شراء نقاط
export async function requestPointsPurchase(
  packageId,
  paymentReference
) {
  if (!packageId || !paymentReference?.trim()) {
    throw new Error("اختر الباقة واكتب بيانات الدفع.");
  }

  const result = await api.post("/points/request", {
    packageId,
    paymentReference: paymentReference.trim()
  });

  if (result.success === false) {
    throw new Error(result.message || "تعذر إرسال طلب الشراء.");
  }

  return result;
}

// استخدام كود تفعيل
export async function redeemPointsCode(code) {
  if (!code?.trim()) {
    throw new Error("اكتب كود التفعيل أولاً.");
  }

  const result = await api.post("/codes/redeem", {
    code: code.trim()
  });

  if (result.success === false) {
    throw new Error(result.message || "تعذر تفعيل الكود.");
  }

  return result;
}
