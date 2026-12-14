
import { useEffect, useRef, useState } from "react";
import { sendAIMessage } from "../services/aiService.js";

export default function Browser() {
  const [url, setUrl] = useState("");
  const [currentUrl, setCurrentUrl] = useState("");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [pageContext, setPageContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(true);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  function openWebsite(event) {
    event.preventDefault();

    let address = url.trim();

    if (!address) {
      setError("اكتب رابط الموقع أولاً.");
      return;
    }

    if (!/^https?:\/\//i.test(address)) {
      address = `https://${address}`;
    }

    try {
      const parsed = new URL(address);

      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("Invalid URL");
      }

      setCurrentUrl(parsed.href);
      setUrl(parsed.href);
      setError("");
    } catch {
      setError("الرابط غير صحيح. حاول مرة أخرى.");
    }
  }

  function openExternal() {
    if (currentUrl) {
      window.open(
        currentUrl,
        "_blank",
        "noopener,noreferrer"
      );
    }
  }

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
        previousMessages.slice(-12),
        pageContext.trim()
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
        err.message || "تعذر الاتصال بالمساعد."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="nexora-smart-browser">
      <header className="nx-header">
        <div className="nx-brand">
          <div className="nx-logo">N</div>

          <div>
            <h1>NEXORA</h1>
            <p>THE NEXT LEVEL OF INTELLIGENCE</p>
          </div>
        </div>

        <span className="nx-online">
          <i /> SMART BROWSER
        </span>
      </header>

      <section className="nx-browser">
        <div className="nx-intro">
          <span className="nx-eyebrow">
            ✦ YOUR INTELLIGENT WEB SPACE
          </span>

          <h2>
            Browse with <span>Intelligence.</span>
          </h2>

          <p>
            افتح مواقعك واستخدم مساعد NEXORA
            الذكي أثناء التصفح.
          </p>
        </div>

        <form
          className="nx-address"
          onSubmit={openWebsite}
        >
          <span>◎</span>

          <input
            type="text"
            value={url}
            onChange={(event) =>
              setUrl(event.target.value)
            }
            placeholder="اكتب رابط الموقع هنا..."
            autoComplete="url"
          />

          <button type="submit">
            فتح الموقع →
          </button>
        </form>

        {error && (
          <div className="nx-error">
            {error}
          </div>
        )}

        <div className="nx-workspace">
          <section className="nx-web-panel">
            <div className="nx-web-toolbar">
              <div className="nx-address-title">
                <span className="nx-secure-dot" />
                <span>
                  {currentUrl || "مساحة التصفح"}
                </span>
              </div>

              {currentUrl && (
                <button
                  type="button"
                  className="nx-external"
                  onClick={openExternal}
                >
                  فتح خارجي ↗
                </button>
              )}
            </div>

            {currentUrl ? (
              <iframe
                key={currentUrl}
                title="NEXORA Smart Browser"
                src={currentUrl}
                referrerPolicy="no-referrer"
                sandbox="allow-scripts allow-forms allow-popups"
              />
            ) : (
              <div className="nx-empty">
                <div className="nx-orb">◎</div>

                <h3>Welcome to NEXORA Browser</h3>

                <p>
                  اكتب رابط أي موقع بالأعلى
                  لبدء التصفح.
                </p>
              </div>
            )}

            <div className="nx-browser-note">
              بعض المواقع تمنع العرض داخل المتصفح
              المدمج. استخدم الفتح الخارجي عند الحاجة.
            </div>
          </section>

          <aside
            className={`nx-assistant ${
              assistantOpen ? "" : "nx-assistant-hidden"
            }`}
          >
            <div className="nx-assistant-header">
              <div className="nx-assistant-title">
                <div className="nx-ai-icon">✦</div>

                <div>
                  <h3>NEXORA AI</h3>
                  <p>YOUR BROWSER ASSISTANT</p>
                </div>
              </div>

              <span className="nx-online">
                <i /> ONLINE
              </span>
            </div>

            <div className="nx-context">
              <label>
                محتوى الصفحة للمساعد
              </label>

              <textarea
                value={pageContext}
                onChange={(event) =>
                  setPageContext(event.target.value)
                }
                placeholder="انسخ النص من الموقع والصقه هنا حتى يستطيع المساعد تحليله..."
                rows={3}
              />

              <p>
                المواقع الخارجية قد تمنع القراءة التلقائية.
                يمكنك لصق النص هنا.
              </p>
            </div>

            <div className="nx-messages">
              {messages.length === 0 && (
                <div className="nx-welcome-message">
                  <div className="nx-message-label">
                    NEXORA AI
                  </div>

                  أهلاً بك! ✨

                  افتح موقعًا واسألني عنه.
                  يمكنك إرسال محتوى الصفحة
                  لمساعدتك في فهمه وتحليله.
                </div>
              )}

              {messages.map((item, index) => (
                <article
                  key={index}
                  className={`nx-message ${
                    item.role === "user"
                      ? "nx-user-message"
                      : "nx-ai-message"
                  }`}
                >
                  <div className="nx-message-label">
                    {item.role === "user"
                      ? "YOU"
                      : "NEXORA AI"}
                  </div>

                  <div>{item.content}</div>
                </article>
              ))}

              {loading && (
                <div className="nx-thinking">
                  NEXORA is thinking...
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            <form
              className="nx-chat-form"
              onSubmit={handleSend}
            >
              <textarea
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                placeholder="اسأل NEXORA..."
                rows={2}
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading || !message.trim()}
              >
                {loading ? "..." : "إرسال ↑"}
              </button>
            </form>

            {error && (
              <div className="nx-chat-error">
                {error}
              </div>
            )}

            <div className="nx-assistant-footer">
              NEXORA AI · SMART BROWSER
            </div>
          </aside>
        </div>

        <button
          type="button"
          className="nx-mobile-assistant"
          onClick={() =>
            setAssistantOpen((current) => !current)
          }
        >
          {assistantOpen
            ? "إخفاء المساعد"
            : "✦ افتح مساعد NEXORA"}
        </button>
      </section>

      <style>{`
        .nexora-smart-browser {
          min-height: 100vh;
          padding-bottom: 30px;
          background: #080914;
          color: #f5f3ff;
          font-family: Arial, sans-serif;
        }

        .nexora-smart-browser * {
          box-sizing: border-box;
        }

        .nx-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 4%;
          background: #0c0d1b;
          border-bottom: 1px solid #29253e;
        }

        .nx-brand,
        .nx-assistant-title {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .nx-logo {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          font-size: 24px;
          font-weight: bold;
          background: linear-gradient(
            135deg, #a855f7, #00d4ff
          );
          box-shadow: 0 0 20px #9333ea55;
        }

        .nx-brand h1 {
          margin: 0;
          font-size: 19px;
          letter-spacing: 3px;
        }

        .nx-brand p {
          margin: 4px 0 0;
          color: #85839f;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .nx-online {
          color: #6ee7c5;
          font-size: 9px;
          white-space: nowrap;
        }

        .nx-online i,
        .nx-secure-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          margin-right: 5px;
          border-radius: 50%;
          background: #4adea9;
        }

        .nx-browser {
          max-width: 1500px;
          margin: auto;
          padding: 25px 18px;
        }

        .nx-intro {
          margin-bottom: 20px;
        }

        .nx-eyebrow {
          color: #22d3ee;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .nx-intro h2 {
          margin: 9px 0;
          font-size: clamp(23px, 4vw, 34px);
        }

        .nx-intro h2 span {
          color: #bd83ff;
        }

        .nx-intro p {
          color: #9693ad;
          font-size: 12px;
        }

        .nx-address {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 12px;
          border: 1px solid #494064;
          border-radius: 13px;
          background: #111222;
          margin-bottom: 18px;
        }

        .nx-address > span {
          color: #22d3ee;
          font-size: 20px;
        }

        .nx-address input {
          flex: 1;
          min-width: 0;
          padding: 10px 3px;
          border: 0;
          outline: 0;
          color: white;
          background: transparent;
          font-size: 13px;
        }

        .nx-address button,
        .nx-chat-form button {
          border: 0;
          border-radius: 9px;
          padding: 11px 15px;
          color: white;
          font-size: 11px;
          font-weight: bold;
          background: linear-gradient(
            120deg, #9333ea, #0891b2
          );
          cursor: pointer;
        }

        .nx-workspace {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 350px;
          gap: 14px;
          align-items: stretch;
        }

        .nx-web-panel,
        .nx-assistant {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #302c48;
          border-radius: 14px;
          background: #10111f;
        }

        .nx-web-panel {
          display: flex;
          flex-direction: column;
          min-height: 620px;
        }

        .nx-web-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px;
          background: #151426;
          border-bottom: 1px solid #302c48;
        }

        .nx-address-title {
          min-width: 0;
          overflow: hidden;
          color: #aaa7c0;
          font-size: 11px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .nx-external {
          flex-shrink: 0;
          border: 1px solid #554174;
          border-radius: 8px;
          padding: 8px 10px;
          color: #d9c6ff;
          background: #211735;
          font-size: 10px;
        }

        .nx-web-panel iframe {
          display: block;
          width: 100%;
          flex: 1;
          min-height: 500px;
          border: 0;
          background: white;
        }

        .nx-empty {
          flex: 1;
          min-height: 500px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 20px;
          background: radial-gradient(
            ellipse at center,
            #251342, #10111f 70%
          );
        }

        .nx-orb {
          color: #bb76ff;
          font-size: 60px;
          text-shadow: 0 0 35px #a855f7;
        }

        .nx-empty h3 {
          font-size: 17px;
        }

        .nx-empty p,
        .nx-browser-note {
          color: #918ca9;
          font-size: 11px;
          line-height: 1.7;
        }

        .nx-browser-note {
          padding: 10px 12px;
          border-top: 1px solid #302c48;
        }

        .nx-assistant {
          display: flex;
          flex-direction: column;
          min-height: 620px;
          background: #0d0d1b;
        }

        .nx-assistant-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 14px;
          border-bottom: 1px solid #302c48;
        }

        .nx-ai-icon {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          color: white;
          background: linear-gradient(
            135deg, #9333ea, #0891b2
          );
        }

        .nx-assistant-title h3 {
          margin: 0;
          font-size: 12px;
        }

        .nx-assistant-title p {
          margin: 4px 0 0;
          color: #88839e;
          font-size: 8px;
        }

        .nx-context {
          padding: 12px;
          border-bottom: 1px solid #302c48;
        }

        .nx-context label {
          display: block;
          margin-bottom: 8px;
          color: #c69bff;
          font-size: 11px;
        }

        .nx-context textarea,
        .nx-chat-form textarea {
          width: 100%;
          resize: vertical;
          border: 1px solid #393450;
          border-radius: 9px;
          padding: 10px;
          outline: 0;
          color: white;
          background: #090a15;
          font-family: inherit;
          font-size: 11px;
          line-height: 1.6;
        }

        .nx-context textarea:focus,
        .nx-chat-form textarea:focus {
          border-color: #9b55db;
        }

        .nx-context p {
          margin: 6px 0 0;
          color: #85819b;
          font-size: 9px;
          line-height: 1.5;
        }

        .nx-messages {
          flex: 1;
          min-height: 180px;
          max-height: 310px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 13px;
        }

        .nx-welcome-message,
        .nx-message {
          border: 1px solid #393450;
          border-radius: 12px;
          padding: 12px;
          color: #e9e3f7;
          font-size: 11px;
          line-height: 1.8;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .nx-welcome-message,
        .nx-ai-message {
          align-self: flex-start;
          background: #191529;
        }

        .nx-user-message {
          align-self: flex-end;
          max-width: 90%;
          background: #29183e;
          border-color: #7143a0;
        }

        .nx-message-label {
          margin-bottom: 5px;
          color: #b986f8;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .nx-thinking {
          color: #22d3ee;
          font-size: 11px;
        }

        .nx-chat-form {
          display: flex;
          align-items: flex-end;
          gap: 8px;
          padding: 12px;
          border-top: 1px solid #302c48;
        }

        .nx-chat-form textarea {
          flex: 1;
          min-width: 0;
        }

        .nx-chat-form button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .nx-assistant-footer {
          padding: 8px 12px;
          color: #77728f;
          font-size: 8px;
          text-align: center;
          letter-spacing: 1px;
        }

        .nx-error,
        .nx-chat-error {
          color: #ff8585;
          font-size: 11px;
          margin: 8px 0;
        }

        .nx-mobile-assistant {
          display: none;
        }

        @media (max-width: 850px) {
          .nx-workspace {
            grid-template-columns: minmax(0, 1fr) 300px;
          }
        }

        @media (max-width: 650px) {
          .nx-browser {
            padding: 17px 10px;
          }

          .nx-workspace {
            grid-template-columns: 1fr;
          }

          .nx-web-panel {
            min-height: 480px;
          }

          .nx-web-panel iframe,
          .nx-empty {
            min-height: 400px;
          }

          .nx-assistant {
            min-height: 500px;
          }

          .nx-assistant-hidden {
            display: none;
          }

          .nx-mobile-assistant {
            display: block;
            width: 100%;
            margin-top: 12px;
            border: 1px solid #60418c;
            border-radius: 10px;
            padding: 12px;
            color: white;
            background: #211735;
            font-weight: bold;
          }

          .nx-address {
            gap: 6px;
            padding: 7px;
          }

          .nx-address button {
            padding: 10px;
          }

          .nx-brand p {
            font-size: 7px;
          }
        }
      `}</style>
    </main>
  );
}
