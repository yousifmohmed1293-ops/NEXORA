
import { useState, useRef, useEffect } from "react";
import { sendAIMessage } from "../services/aiService.js";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  async function handleSend(event) {
    event.preventDefault();

    const text = message.trim();

    if (!text || loading) return;

    const previousMessages = messages;

    setMessages((current) => [
      ...current,
      { role: "user", content: text }
    ]);

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const result = await sendAIMessage(
        text,
        previousMessages.slice(-12)
      );

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: result.answer
        }
      ]);
    } catch (err) {
      setError(
        err.message || "حدث خطأ. حاول مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="nexora-chat">
      <header className="chat-header">
        <div className="chat-brand">
          <div className="chat-logo">N</div>

          <div>
            <h1>NEXORA</h1>
            <p>THE NEXT LEVEL OF INTELLIGENCE</p>
          </div>
        </div>

        <span className="ai-status">
          <span className="status-dot" />
          AI ASSISTANT
        </span>
      </header>

      <section className="chat-content">
        {messages.length === 0 && (
          <div className="chat-welcome">
            <div className="welcome-symbol">✦</div>

            <h2>
              Welcome to <span>NEXORA</span>
            </h2>

            <p>
              Your intelligent space. Ask anything
              and start exploring.
            </p>
          </div>
        )}

        <div className="message-list">
          {messages.map((item, index) => (
            <article
              key={index}
              className={`chat-message ${item.role}`}
            >
              <div className="message-label">
                {item.role === "user"
                  ? "YOU"
                  : "NEXORA AI"}
              </div>

              <div className="message-bubble">
                {item.content}
              </div>
            </article>
          ))}

          {loading && (
            <div className="typing-indicator">
              NEXORA is thinking...
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </section>

      <footer className="chat-footer">
        {error && (
          <div className="chat-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSend}>
          <textarea
            value={message}
            onChange={(event) =>
              setMessage(event.target.value)
            }
            placeholder="Message NEXORA..."
            rows={2}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || !message.trim()}
          >
            {loading ? "..." : "SEND ↑"}
          </button>
        </form>

        <p className="chat-disclaimer">
          NEXORA AI can make mistakes. Verify important information.
        </p>
      </footer>

      <style>{`
        .nexora-chat {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: #080914;
          color: #f4f3ff;
          font-family: Arial, sans-serif;
        }

        .chat-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 18px 5%;
          border-bottom: 1px solid #25243b;
          background: #0c0d1b;
        }

        .chat-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .chat-logo {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          font-size: 25px;
          font-weight: bold;
          color: white;
          background: linear-gradient(
            135deg, #a855f7, #00d4ff
          );
          box-shadow: 0 0 22px #8b5cf655;
        }

        .chat-brand h1 {
          margin: 0;
          letter-spacing: 3px;
          font-size: 19px;
        }

        .chat-brand p {
          margin: 5px 0 0;
          color: #85839f;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .ai-status {
          color: #00d4ff;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .status-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          margin-right: 6px;
          border-radius: 50%;
          background: #00e5a0;
        }

        .chat-content {
          flex: 1;
          width: 100%;
          max-width: 850px;
          box-sizing: border-box;
          margin: 0 auto;
          padding: 35px 18px;
        }

        .chat-welcome {
          text-align: center;
          margin: 75px auto 55px;
        }

        .welcome-symbol {
          color: #00d4ff;
          font-size: 55px;
          text-shadow: 0 0 25px #00d4ff88;
        }

        .chat-welcome h2 {
          font-size: 27px;
        }

        .chat-welcome h2 span {
          color: #b47aff;
        }

        .chat-welcome p {
          color: #9694ad;
          line-height: 1.7;
        }

        .message-list {
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .chat-message {
          max-width: 85%;
        }

        .chat-message.user {
          align-self: flex-end;
        }

        .chat-message.assistant {
          align-self: flex-start;
        }

        .message-label {
          margin-bottom: 8px;
          color: #00d4ff;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .message-bubble {
          padding: 15px;
          border: 1px solid #34314d;
          border-radius: 15px;
          background: #151629;
          line-height: 1.8;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .user .message-bubble {
          border-color: #7545b8;
          background: #211735;
        }

        .typing-indicator {
          color: #00d4ff;
          font-size: 13px;
        }

        .chat-footer {
          width: 100%;
          max-width: 850px;
          box-sizing: border-box;
          margin: 0 auto;
          padding: 15px 18px 22px;
        }

        .chat-footer form {
          display: flex;
          gap: 10px;
          padding: 10px;
          border: 1px solid #494064;
          border-radius: 16px;
          background: #111222;
        }

        .chat-footer textarea {
          flex: 1;
          min-width: 0;
          resize: vertical;
          border: 0;
          outline: 0;
          color: white;
          background: transparent;
          padding: 10px;
          font: inherit;
        }

        .chat-footer button {
          align-self: flex-end;
          border: 0;
          border-radius: 11px;
          padding: 12px 17px;
          color: white;
          font-weight: bold;
          background: linear-gradient(
            120deg, #9333ea, #0891b2
          );
          cursor: pointer;
        }

        .chat-footer button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .chat-disclaimer {
          color: #77758e;
          text-align: center;
          font-size: 10px;
        }

        .chat-error {
          color: #ff7777;
          margin-bottom: 10px;
          font-size: 13px;
        }

        @media (max-width: 520px) {
          .chat-brand p {
            font-size: 7px;
          }

          .ai-status {
            font-size: 8px;
          }

          .chat-welcome h2 {
            font-size: 22px;
          }

          .chat-message {
            max-width: 95%;
          }
        }
      `}</style>
    </main>
  );
}
