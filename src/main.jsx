
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Sparkles,
  Globe,
  Search,
  ArrowUp,
  Shield,
  Settings,
  Menu,
  X,
  ExternalLink,
  MessageSquare,
  PanelRight,
  Zap,
  Lock,
  Monitor,
  Paperclip,
  Send,
  Command,
} from "lucide-react";
import "./styles.css";

function App() {
  const [url, setUrl] = useState("");
  const [activeUrl, setActiveUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [showAssistant, setShowAssistant] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  function openWebsite(e) {
    e.preventDefault();
    let address = url.trim();
    if (!address) return;

    if (!/^https?:\/\//i.test(address)) {
      address = "https://" + address;
    }

    setActiveUrl(address);
    setUrl(address);
  }

  function sendMessage(e) {
    e.preventDefault();
    if (!question.trim()) return;

    setMessages((old) => [
      ...old,
      { role: "user", text: question.trim() },
      {
        role: "assistant",
        text: "وصل سؤالك بنجاح! ربط الذكاء الاصطناعي بالخادم لم يتم تفعيله بعد. سيتم تشغيل الإجابات الذكية بعد إعداد خدمة AI.",
      },
    ]);

    setQuestion("");
  }

  function resetBrowser() {
    setActiveUrl("");
    setUrl("");
  }

  return (
    <main className="app">
      <div className="background-glow glow-one"></div>
      <div className="background-glow glow-two"></div>

      <header className="topbar">
        <button
          className="mobile-menu icon-button"
          onClick={() => setShowMenu(!showMenu)}
          aria-label="القائمة"
        >
          {showMenu ? <X /> : <Menu />}
        </button>

        <button className="brand" onClick={resetBrowser}>
          <span className="brand-icon">
            <Command size={23} />
          </span>
          <span>
            <strong>NEXORA</strong>
            <small>THE NEXT LEVEL OF INTELLIGENCE</small>
          </span>
        </button>

        <nav className={showMenu ? "nav-links nav-open" : "nav-links"}>
          <button className="nav-item active" onClick={resetBrowser}>
            <Globe size={17} /> المتصفح
          </button>
          <button
            className="nav-item"
            onClick={() => {
              setMessages([]);
              setShowMenu(false);
            }}
          >
            <MessageSquare size={17} /> المساعد الذكي
          </button>
          <button className="nav-item" onClick={() => setShowAdmin(true)}>
            <Shield size={17} /> لوحة المالك
          </button>
        </nav>

        <div className="top-actions">
          <span className="online-status">
            <i></i> الواجهة جاهزة
          </span>
          <button
            className="icon-button settings-button"
            onClick={() => setShowAdmin(true)}
            aria-label="الإعدادات"
          >
            <Settings size={19} />
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-tag">
          <Sparkles size={14} /> FUTURE BROWSING EXPERIENCE
        </div>

        <h1>
          اكتشف الإنترنت
          <br />
          <span>بطريقة أذكى.</span>
        </h1>

        <p>
          متصفحك الجديد مع مساحة مخصصة لمساعد الذكاء الاصطناعي.
          <br />
          كل أدواتك في مكان واحد.
        </p>

        <form className="search-box" onSubmit={openWebsite}>
          <Globe className="search-globe" size={21} />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="اكتب رابط الموقع الذي تريد زيارته..."
            dir="auto"
          />
          <button type="submit" className="search-button">
            <span>اذهب</span>
            <ArrowUp size={18} />
          </button>
        </form>

        <div className="search-hint">
          <Lock size={13} /> بعض المواقع قد تمنع العرض داخل المتصفح المدمج
        </div>
      </section>

      <section className="workspace">
        <div className="workspace-toolbar">
          <div className="toolbar-left">
            <div className="window-dots">
              <i></i><i></i><i></i>
            </div>
            <span className="workspace-title">
              <Monitor size={15} /> مساحة التصفح
            </span>
          </div>

          <div className="toolbar-right">
            <button className="tool-button" onClick={resetBrowser}>
              <Globe size={16} />
            </button>
            <button
              className="tool-button"
              onClick={() => setShowAssistant(!showAssistant)}
            >
              <PanelRight size={16} />
            </button>
            <button
              className="tool-button"
              onClick={() =>
                activeUrl &&
                window.open(activeUrl, "_blank", "noopener,noreferrer")
              }
              disabled={!activeUrl}
            >
              <ExternalLink size={16} />
            </button>
          </div>
        </div>

        <div className={`workspace-body ${showAssistant ? "" : "assistant-hidden"}`}>
          <section className="browser-panel">
            {activeUrl ? (
              <div className="browser-content">
                <div className="address-strip" dir="ltr">
                  <Shield size={14} />
                  <span>{activeUrl}</span>
                </div>
                <iframe
                  key={activeUrl}
                  title="NEXORA Browser"
                  src={activeUrl}
                  referrerPolicy="no-referrer"
                  allow="fullscreen"
                />
              </div>
            ) : (
              <div className="browser-welcome">
                <div className="welcome-orb">
                  <Globe size={39} />
                  <span></span>
                </div>
                <h2>مرحباً بك في NEXORA</h2>
                <p>اكتب رابط أي موقع في شريط البحث للبدء.</p>
                <div className="quick-features">
                  <div><Zap size={18} /><span>تصفح سريع</span></div>
                  <div><Sparkles size={18} /><span>مساعد ذكي</span></div>
                  <div><Shield size={18} /><span>واجهة آمنة</span></div>
                </div>
              </div>
            )}
          </section>

          {showAssistant && (
            <aside className="assistant-panel">
              <div className="assistant-heading">
                <div className="assistant-title">
                  <div className="ai-avatar">
                    <Sparkles size={19} />
                  </div>
                  <div>
                    <strong>مساعد NEXORA</strong>
                    <small>AI ASSISTANT</small>
                  </div>
                </div>
                <span className="ai-status"></span>
              </div>

              <div className="assistant-content">
                {messages.length === 0 ? (
                  <div className="assistant-intro">
                    <div className="assistant-big-icon">
                      <Sparkles size={28} />
                    </div>
                    <h3>كيف أساعدك اليوم؟</h3>
                    <p>
                      اكتب سؤالك أو شارك محتوى تريد تحليله.
                      ستتوفر الإجابات الذكية بعد ربط خدمة AI.
                    </p>
                    <div className="suggestion-list">
                      <button onClick={() => setQuestion("حلل محتوى هذه الصفحة")}>
                        <Search size={15} /> حلل محتوى صفحة
                      </button>
                      <button onClick={() => setQuestion("لخص هذا النص")}>
                        <MessageSquare size={15} /> لخص نصاً
                      </button>
                      <button onClick={() => setQuestion("ساعدني في فهم هذه الصورة")}>
                        <Paperclip size={15} /> تحليل صورة
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="chat-messages">
                    {messages.map((message, index) => (
                      <div
                        key={index}
                        className={`chat-message ${message.role}`}
                      >
                        {message.role === "assistant" && <Sparkles size={15} />}
                        <p>{message.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form className="chat-input-area" onSubmit={sendMessage}>
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="اكتب رسالتك هنا..."
                  rows="2"
                />
                <div className="chat-input-footer">
                  <span><Lock size={12} /> مساحة المساعد</span>
                  <button
                    type="submit"
                    className="send-button"
                    disabled={!question.trim()}
                    aria-label="إرسال"
                  >
                    <Send size={17} />
                  </button>
                </div>
              </form>
            </aside>
          )}
        </div>
      </section>

      <footer className="footer">
        <span>© 2026 NEXORA</span>
        <span><Sparkles size={13} /> THE FUTURE STARTS HERE</span>
        <span className="footer-version">VERSION 1.0</span>
      </footer>

      {showAdmin && (
        <div className="modal-backdrop" onClick={() => setShowAdmin(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close icon-button"
              onClick={() => setShowAdmin(false)}
            >
              <X size={19} />
            </button>
            <div className="modal-icon"><Shield size={27} /></div>
            <h2>لوحة تحكم المالك</h2>
            <p>
              لوحة المالك تحتاج إلى تسجيل دخول آمن والتحقق من الصلاحيات
              على الخادم قبل تفعيلها.
            </p>
            <button
              className="primary-button modal-action"
              onClick={() => setShowAdmin(false)}
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
