
import { useState } from "react";

export default function Browser() {
  const [url, setUrl] = useState("");
  const [currentUrl, setCurrentUrl] = useState("");
  const [error, setError] = useState("");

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
        throw new Error("Invalid protocol");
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

  return (
    <main className="nexora-browser">
      <header className="browser-header">
        <div className="browser-brand">
          <div className="browser-logo">N</div>
          <div>
            <h1>NEXORA</h1>
            <p>INTELLIGENT BROWSER</p>
          </div>
        </div>

        <span className="browser-label">
          CYBER SPACE
        </span>
      </header>

      <section className="browser-workspace">
        <div className="browser-intro">
          <span>✦ YOUR DIGITAL SPACE</span>
          <h2>Explore the web.</h2>
          <p>
            Browse websites and use NEXORA AI
            to analyze content you share.
          </p>
        </div>

        <form
          className="address-bar"
          onSubmit={openWebsite}
        >
          <span className="lock-symbol">⌑</span>

          <input
            type="text"
            value={url}
            onChange={(event) =>
              setUrl(event.target.value)
            }
            placeholder="Enter a website URL..."
            autoComplete="url"
          />

          <button type="submit">
            GO →
          </button>
        </form>

        {error && (
          <p className="browser-error">{error}</p>
        )}

        <section className="browser-view">
          {currentUrl ? (
            <>
              <div className="view-toolbar">
                <span>{currentUrl}</span>

                <button
                  type="button"
                  onClick={openExternal}
                >
                  Open externally ↗
                </button>
              </div>

              <iframe
                title="NEXORA website viewer"
                src={currentUrl}
                referrerPolicy="no-referrer"
                sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
              />

              <p className="iframe-note">
                If this website refuses to load here,
                open it externally or share its content
                with NEXORA AI.
              </p>
            </>
          ) : (
            <div className="browser-empty">
              <div className="empty-icon">◎</div>
              <h3>Your next destination</h3>
              <p>
                Enter a website address above to begin.
              </p>
            </div>
          )}
        </section>
      </section>

      <style>{`
        .nexora-browser {
          min-height: 100vh;
          background: #080914;
          color: #f5f3ff;
          font-family: Arial, sans-serif;
        }

        .browser-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 5%;
          border-bottom: 1px solid #25243b;
          background: #0c0d1b;
        }

        .browser-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .browser-logo {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          font-size: 25px;
          font-weight: bold;
          background: linear-gradient(
            135deg, #a855f7, #00d4ff
          );
          box-shadow: 0 0 22px #8b5cf655;
        }

        .browser-brand h1 {
          margin: 0;
          font-size: 19px;
          letter-spacing: 3px;
        }

        .browser-brand p {
          margin: 5px 0 0;
          color: #85839f;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .browser-label {
          color: #00d4ff;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .browser-workspace {
          max-width: 1100px;
          margin: auto;
          padding: 35px 18px;
        }

        .browser-intro {
          margin: 15px 0 28px;
        }

        .browser-intro span {
          color: #00d4ff;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .browser-intro h2 {
          margin: 12px 0;
          font-size: clamp(28px, 5vw, 44px);
        }

        .browser-intro p {
          color: #9997b0;
          line-height: 1.7;
        }

        .address-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          border: 1px solid #494064;
          border-radius: 15px;
          background: #111222;
        }

        .lock-symbol {
          color: #00d4ff;
          padding-left: 5px;
        }

        .address-bar input {
          flex: 1;
          min-width: 0;
          padding: 12px 5px;
          border: 0;
          outline: 0;
          color: white;
          background: transparent;
          font-size: 14px;
        }

        .address-bar button,
        .view-toolbar button {
          border: 0;
          border-radius: 10px;
          padding: 12px 16px;
          color: white;
          font-weight: bold;
          background: linear-gradient(
            120deg, #9333ea, #0891b2
          );
          cursor: pointer;
        }

        .browser-error {
          color: #ff7777;
          font-size: 13px;
        }

        .browser-view {
          min-height: 430px;
          margin-top: 24px;
          overflow: hidden;
          border: 1px solid #302c48;
          border-radius: 17px;
          background: #10111f;
        }

        .view-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px;
          border-bottom: 1px solid #302c48;
        }

        .view-toolbar span {
          overflow: hidden;
          color: #aaa7c0;
          font-size: 12px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .view-toolbar button {
          flex-shrink: 0;
          padding: 9px 11px;
          font-size: 11px;
        }

        .browser-view iframe {
          display: block;
          width: 100%;
          height: 600px;
          border: 0;
          background: white;
        }

        .iframe-note {
          padding: 12px;
          color: #aaa7c0;
          font-size: 12px;
          line-height: 1.6;
        }

        .browser-empty {
          display: grid;
          place-content: center;
          min-height: 430px;
          text-align: center;
          padding: 15px;
        }

        .empty-icon {
          color: #a855f7;
          font-size: 55px;
          text-shadow: 0 0 25px #a855f766;
        }

        .browser-empty h3 {
          margin-bottom: 5px;
        }

        .browser-empty p {
          color: #9290aa;
          font-size: 13px;
        }

        @media (max-width: 520px) {
          .browser-label {
            font-size: 8px;
          }

          .browser-view iframe {
            height: 480px;
          }

          .address-bar {
            gap: 5px;
          }

          .address-bar button {
            padding: 11px;
          }
        }
      `}</style>
    </main>
  );
}
