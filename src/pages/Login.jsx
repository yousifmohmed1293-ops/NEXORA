
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../auth";
import { useAuth } from "../AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await loginUser(email.trim(), password);
      } else {
        await registerUser(email.trim(), password);
      }

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.code === "auth/invalid-credential"
          ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
          : err.code === "auth/email-already-in-use"
          ? "هذا البريد مسجل بالفعل."
          : err.code === "auth/weak-password"
          ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل."
          : err.message || "حدث خطأ، حاول مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Link to="/" className="login-brand">
          NEXORA<span>.</span>
        </Link>

        <div className="login-icon">✦</div>

        <h1>
          {mode === "login" ? "مرحبًا بعودتك" : "أنشئ حسابك"}
        </h1>

        <p className="login-description">
          {mode === "login"
            ? "سجّل الدخول لمتابعة رحلتك مع الذكاء الاصطناعي."
            : "انضم إلى NEXORA واكتشف مستوى جديدًا من الذكاء."}
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">البريد الإلكتروني</label>

          <input
            id="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="password">كلمة المرور</label>

          <input
            id="password"
            type="password"
            placeholder="6 أحرف على الأقل"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            autoComplete={
              mode === "login"
                ? "current-password"
                : "new-password"
            }
            required
          />

          {error && (
            <div className="login-error">{error}</div>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? "جارٍ التنفيذ..."
              : mode === "login"
              ? "تسجيل الدخول"
              : "إنشاء الحساب"}
          </button>
        </form>

        <div className="login-switch">
          {mode === "login"
            ? "ليس لديك حساب؟"
            : "لديك حساب بالفعل؟"}

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "إنشاء حساب" : "تسجيل الدخول"}
          </button>
        </div>
      </section>
    </main>
  );
}
