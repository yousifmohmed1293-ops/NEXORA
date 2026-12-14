
import { useState } from "react";
import { Link } from "react-router-dom";

export default function Home() {
  const [activeTab, setActiveTab] = useState("browser");

  return (
    <main className="nexora-home">
      <header className="home-header">
        <div className="home-brand">
          <div className="home-logo">N</div>
          <div>
            <h1>NEXORA</h1>
            <p>THE NEXT LEVEL OF INTELLIGENCE</p>
          </div>
        </div>

        <nav>
          <Link to="/chat">AI ASSISTANT</Link>
          <Link to="/browser">BROWSER</Link>
        </nav>
      </header>

      <section className="home-hero">
        <div className="hero-glow" />

        <span className="hero-label">
          ✦ WELCOME TO THE FUTURE
        </span>

        <h2>
          Explore Beyond
          <br />
          <span>Limits.</span>
        </h2>

        <p>
          One intelligent space to browse, discover,
          create and think beyond boundaries.
        </p>

        <div className="hero-actions">
          <Link to="/chat" className="primary-action">
            Start with AI →
          </Link>

          <Link to="/browser" className="secondary-action">
            Open Browser
          </Link>
        </div>
      </section>

      <section className="home-workspace">
        <div className="workspace-heading">
          <div>
            <span>YOUR WORKSPACE</span>
            <h2>Choose your experience</h2>
          </div>

          <div className="workspace-status">
            <i />
            NEXORA ONLINE
          </div>
        </div>

        <div className="experience-tabs">
          <button
            className={activeTab === "browser" ? "selected" : ""}
            onClick={() => setActiveTab("browser")}
          >
            ◎ Browser
          </button>

          <button
            className={activeTab === "ai" ? "selected" : ""}
            onClick={() => setActiveTab("ai")}
          >
            ✦ AI Assistant
          </button>
        </div>

        {activeTab === "browser" ? (
          <Link to="/browser" className="experience-card">
            <div className="experience-icon">◎</div>
            <div>
              <h3>Intelligent Browser</h3>
              <p>
                Open websites and explore the web
                in your NEXORA workspace.
              </p>
            </div>
            <span>OPEN →</span>
          </Link>
        ) : (
          <Link to="/chat" className="experience-card">
            <div className="experience-icon">✦</div>
            <div>
              <h3>NEXORA AI</h3>
              <p>
                Ask questions, think through ideas
                and get intelligent answers.
              </p>
            </div>
            <span>CHAT →</span>
          </Link>
        )}
      </section>

      <footer className="home-footer">
        NEXORA © 2026 · THE NEXT LEVEL OF INTELLIGENCE
      </footer>

      <style>{`
        .nexora-home {
          min-height: 100vh;
          color: #f4f3ff;
          background:
            radial-gradient(
              ellipse at 50% 20%,
              #21113b 0%,
              #0a0a17 48%,
              #070811 100%
            );
          font-family: Arial, sans-serif;
        }

        .home-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 6%;
          border-bottom: 1px solid #29243d;
          background: #090a16cc;
        }

        .home-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .home-logo {
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          border-radius: 13px;
          font-size: 25px;
          font-weight: bold;
          background: linear-gradient(
            135deg, #a855f7, #00d4ff
          );
          box-shadow: 0 0 24px #8b5cf655;
        }

        .home-brand h1 {
          margin: 0;
          font-size: 19px;
          letter-spacing: 3px;
        }

        .home-brand p {
          margin: 5px 0 0;
          color: #9994b2;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .home-header nav {
          display: flex;
          gap: 20px;
        }

        .home-header nav a {
          color: #c8c3dd;
          text-decoration: none;
          font-size: 11px;
        }

        .home-hero {
          position: relative;
          overflow: hidden;
          text-align: center;
          padding: 95px 20px 85px;
        }

        .hero-glow {
          position: absolute;
          top: 20px;
          left: 50%;
          width: 270px;
          height: 270px;
          transform: translateX(-50%);
          border-radius: 50%;
          background: #a855f7;
          filter: blur(130px);
          opacity: .17;
          pointer-events: none;
        }

        .hero-label {
          position: relative;
          color: #00d4ff;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .home-hero h2 {
          position: relative;
          margin: 22px 0;
          font-size: clamp(45px, 9vw, 78px);
          line-height: 1.1;
          letter-spacing: -2px;
        }

        .home-hero h2 span {
          color: #b47aff;
          text-shadow: 0 0 35px #a855f755;
        }

        .home-hero > p {
          max-width: 520px;
          margin: 0 auto;
          color: #aaa7c0;
          line-height: 1.8;
          font-size: 14px;
        }

        .hero-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 30px;
        }

        .hero-actions a {
          padding: 14px 22px;
          border-radius: 11px;
          text-decoration: none;
          font-size: 13px;
          font-weight: bold;
        }

        .primary-action {
          color: white;
          background: linear-gradient(
            120deg, #9333ea, #0891b2
          );
          box-shadow: 0 0 24px #9333ea44;
        }

        .secondary-action {
          color: #d8d3eb;
          border: 1px solid #494064;
          background: #151326;
        }

        .home-workspace {
          max-width: 900px;
          margin: 0 auto;
          padding: 25px 18px 65px;
        }

        .workspace-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }

        .workspace-heading > div:first-child > span {
          color: #00d4ff;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .workspace-heading h2 {
          font-size: 23px;
        }

        .workspace-status {
          color: #00e5a0;
          font-size: 10px;
        }

        .workspace-status i {
          display: inline-block;
          width: 7px;
          height: 7px;
          margin-right: 6px;
          border-radius: 50%;
          background: #00e5a0;
        }

        .experience-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 15px;
        }

        .experience-tabs button {
          flex: 1;
          padding: 13px;
          border: 1px solid #353047;
          border-radius: 10px;
          color: #aaa7c0;
          background: #111222;
          cursor: pointer;
        }

        .experience-tabs button.selected {
          color: #00d4ff;
          border-color: #8052bb;
          background: #211735;
        }

        .experience-card {
          display: flex;
          align-items: center;
          gap: 17px;
          padding: 23px;
          border: 1px solid #39334f;
          border-radius: 16px;
          color: white;
          background: linear-gradient(
            120deg, #171528, #101625
          );
          text-decoration: none;
        }

        .experience-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 52px;
          height: 52px;
          border-radius: 14px;
          color: #00d4ff;
          background: #25203e;
          font-size: 27px;
        }

        .experience-card h3 {
          margin: 0 0 8px;
        }

        .experience-card p {
          margin: 0;
          color: #9996b0;
          font-size: 12px;
          line-height: 1.6;
        }

        .experience-card > span {
          margin-left: auto;
          color: #00d4ff;
          font-size: 10px;
          white-space: nowrap;
        }

        .home-footer {
          padding: 23px 10px;
          border-top: 1px solid #29243d;
          color: #77738f;
          text-align: center;
          font-size: 9px;
          letter-spacing: 1px;
        }

        @media (max-width: 520px) {
          .home-header nav {
            gap: 10px;
          }

          .home-header nav a {
            font-size: 9px;
          }

          .workspace-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .experience-card {
            gap: 10px;
            padding: 15px;
          }

          .experience-icon {
            width: 42px;
            height: 42px;
          }

          .experience-card h3 {
            font-size: 14px;
          }

          .experience-card > span {
            font-size: 8px;
          }
        }
      `}</style>
    </main>
  );
}
