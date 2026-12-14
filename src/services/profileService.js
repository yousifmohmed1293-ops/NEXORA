
import api from "./apiClient.js";

export async function createUserProfile() {
  const result = await api.post("/profile", {});

  if (!result.success) {
    throw new Error(
      result.error || "تعذر إنشاء ملف المستخدم."
    );
  }

  return result.profile || result;
}

export async function getUserProfile() {
  const result = await api.get("/profile");

  if (!result.success) {
    throw new Error(
      result.error || "تعذر تحميل بيانات المستخدم."
    );
  }

  return result.profile || result;
}
