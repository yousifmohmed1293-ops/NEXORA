
import {
  adminDb,
  verifyUser
} from "../_lib/firebaseAdmin.js";

import {
  checkPlatformAccess
} from "../_lib/access.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const allowed = await checkPlatformAccess(
    req,
    res,
    { requireAI: true }
  );

  if (!allowed) return;

  try {
    const user = await verifyUser(req);

    const profile = await adminDb
      .collection("users")
      .doc(user.uid)
      .get();

    if (!profile.exists) {
      return res.status(404).json({
        error: "Complete your profile first"
      });
    }

    if (profile.data().status === "suspended") {
      return res.status(403).json({
        error: "ACCOUNT_SUSPENDED"
      });
    }

    const { message, history = [] } = req.body || {};

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 12000
    ) {
      return res.status(400).json({
        error: "Message must contain 1 to 12000 characters"
      });
    }

    if (
      !Array.isArray(history) ||
      history.length > 12 ||
      history.some((item) =>
        !item ||
        !["user", "assistant"].includes(item.role) ||
        typeof item.content !== "string" ||
        item.content.length > 6000
      )
    ) {
      return res.status(400).json({
        error: "Invalid conversation history"
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: "AI service is not configured"
      });
    }

    const input = [
      ...history.map((item) => ({
        role: item.role,
        content: item.content
      })),
      {
        role: "user",
        content: message.trim()
      }
    ];

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model:
            process.env.NEXORA_AI_MODEL ||
            "gpt-6.3-astra",
          instructions:
            "You are NEXORA, a helpful and intelligent AI assistant. Answer clearly, accurately, and in the user's language. Never claim to have accessed a website or file unless its content was actually provided to you.",
          input,
          max_output_tokens: 1500
        }),
        signal: AbortSignal.timeout(60000)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("AI provider error:", result);

      return res.status(502).json({
        error: "AI provider request failed"
      });
    }

    const answer = (result.output || [])
      .filter((item) => item.type === "message")
      .flatMap((item) => item.content || [])
      .filter((item) => item.type === "output_text")
      .map((item) => item.text)
      .join("\n")
      .trim();

    if (!answer) {
      return res.status(502).json({
        error: "The AI returned an empty response"
      });
    }

    return res.status(200).json({
      success: true,
      answer,
      responseId: result.id || null
    });

  } catch (error) {
    console.error("NEXORA AI error:", error);

    return res.status(500).json({
      error: "Unable to process your message"
    });
  }
}
