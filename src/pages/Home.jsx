import { Link } from "react-router-dom";

export default function Home() {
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
          <Link to="/browser">BROWSER</Link>
          <Link to="/points">POINTS</Link>
        </nav>
      </header>

      <section className="home-hero">
        <span className="hero-label">✦ WELCOME TO NEXORA</span>

        <h2>
          Explore Beyond
          <br />
          <span>Limits.</span>
        </h2>

        <p>
          تصفح الإنترنت واستخدم TOFAS لاكتشاف الأسئلة
          وحلها وترتيب إجاباتها بسهولة.
        </p>

        <Link to="/browser" className="primary-action">
          افتح المتصفح ←
        </Link>
      </section>

      <section className="home-workspace">
        <div className="experience-card">
          <div className="experience-icon">✦</div>

          <div>
            <h3>TOFAS</h3>
            <p>
              يفحص صورة الصفحة أو محتواها، ويحل الأسئلة
              الموجودة ويرتب الإجابات.
            </p>
          </div>

          <Link to="/browser">ابدأ ←</Link>
        </div>
      </section>

      <footer>
        NEXORA © 2026 · THE NEXT LEVEL OF INTELLIGENCE
      </footer>

      <style>{`
        .nexora-home {
          min-height: 100vh;
          color: #f4f3ff;
          background:
            radial-gradient(ellipse at 50% 20%, #21113b 0%, #0a0a17 48%, #070811 100%);
          font-family: Arial, sans-serif;
        }

        .home-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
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
          background: linear-gradient(135deg, #a855f7, #00d4ff);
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
          gap: 18px;
        }

        .home-header nav a {
          color: #c8c3dd;
          text-decoration: none;
          font-size: 11px;
        }

        .home-hero {
          text-align: center;
          padding: 100px 20px 85px;
        }

        .hero-label {
          color: #00d4ff;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .home-hero h2 {
          margin: 22px 0;
          font-size: clamp(45px, 9vw, 78px);
          line-height: 1.1;
          letter-spacing: -2px;
        }

        .home-hero h2 span {
          color: #b47aff;
          text-shadow: 0 0 35px #a855f755;
        }

        .home-hero p {
          max-width: 520px;
          margin: 0 auto;
          color: #aaa7c0;
          line-height: 1.9;
          font-size: 14px;
        }

        .primary-action {
          display: inline-block;
          margin-top: 30px;
          padding: 15px 28px;
          border-radius: 11px;
          color: white;
          text-decoration: none;
          font-size: 13px;
          font-weight: bold;
          background: linear-gradient(120deg, #9333ea, #0891b2);
          box-shadow: 0 0 24px #9333ea44;
        }

        .home-workspace {
          max-width: 850px;
          margin: auto;
          padding: 20px 18px 70px;
        }

        .experience-card {
          display: flex;
          align-items: center;
          gap: 17px;
          padding: 24px;
          border: 1px solid #60418c;
          border-radius: 16px;
          color: white;
          background: linear-gradient(120deg, #171528, #101625);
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
          color: #c99aff;
        }

        .experience-card p {
          margin: 0;
          color: #9996b0;
          font-size: 12px;
          line-height: 1.8;
        }

        .experience-card > a {
          margin-left: auto;
          color: #00d4ff;
          text-decoration: none;
          font-size: 12px;
          white-space: nowrap;
        }

        .nexora-home footer {
          padding: 23px 10px;
          border-top: 1px solid #29243d;
          color: #77738f;
          text-align: center;
          font-size: 9px;
          letter-spacing: 1px;
        }

        @media (max-width: 520px) {
          .home-header nav { gap: 10px; }
          .home-header nav a { font-size: 9px; }
          .experience-card { gap: 10px; padding: 15px; }
          .experience-icon { width: 42px; height: 42px; }
          .experience-card h3 { font-size: 14px; }
          .experience-card p { font-size: 11px; }
        }
      `}</style>
    </main>
  );
}
