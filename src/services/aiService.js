
import api from "./apiClient.js";

export async function sendAIMessage(
  message,
  history = [],
  pageContext = ""
) {
  if (
    typeof message !== "string" ||
    !message.trim()
  ) {
    throw new Error("اكتب رسالتك أولاً.");
  }

  if (
    typeof pageContext !== "string" ||
    pageContext.length > 20000
  ) {
    throw new Error("محتوى الصفحة غير صالح أو طويل جداً.");
  }

  const result = await api.post("/ai/chat", {
    message: message.trim(),
    history,
    pageContext: pageContext.trim()
  });

  if (!result.success || !result.answer) {
    throw new Error("لم يتم استلام إجابة من المساعد.");
  }

  return {
    answer: result.answer,
    responseId: result.responseId || null,
    chargedPoints: result.chargedPoints ?? 0
  };
}
