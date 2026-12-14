
import api from "./apiClient.js";

export async function sendAIMessage(message, history = []) {
  if (
    typeof message !== "string" ||
    !message.trim()
  ) {
    throw new Error("اكتب رسالتك أولاً.");
  }

  const result = await api.post("/ai/chat", {
    message: message.trim(),
    history
  });

  if (!result.success || !result.answer) {
    throw new Error("لم يتم استلام إجابة من المساعد.");
  }

  return {
    answer: result.answer,
    responseId: result.responseId || null
  };
}
