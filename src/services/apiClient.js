
import { auth } from "../firebase.js";

const API_BASE = "/api";

async function apiRequest(path, options = {}) {
  const user = auth?.currentUser;

  if (!user) {
    throw new Error("يجب تسجيل الدخول أولاً.");
  }

  const token = await user.getIdToken();

  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: options.body
      ? JSON.stringify(options.body)
      : undefined
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("استجابة غير صالحة من الخادم.");
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
      data.error ||
      "حدث خطأ أثناء تنفيذ الطلب."
    );
  }

  return data;
}

export const api = {
  get(path) {
    return apiRequest(path);
  },

  post(path, body) {
    return apiRequest(path, {
      method: "POST",
      body
    });
  },

  put(path, body) {
    return apiRequest(path, {
      method: "PUT",
      body
    });
  },

  patch(path, body) {
    return apiRequest(path, {
      method: "PATCH",
      body
    });
  }
};

export default api;
