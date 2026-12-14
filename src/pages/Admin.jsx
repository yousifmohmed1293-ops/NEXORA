
import React, { useEffect, useState } from "react";

import {
  verifyAdminAccess,
  getAdminUsers,
  manageUser,
  getPointsOrders,
  reviewPointsOrder,
  getSubscriptionRequests,
  reviewSubscription,
  getActivationCodes,
  createActivationCodes,
  manageActivationCode,
  getAdminSettings,
  saveAdminSettings
} from "../services/adminService.js";

const sections = [
  ["overview", "الرئيسية"],
  ["users", "المستخدمون"],
  ["points", "طلبات النقاط"],
  ["subscriptions", "الاشتراكات"],
  ["codes", "أكواد التفعيل"],
  ["settings", "إعدادات الموقع"]
];

export default function Admin() {
  const [section, setSection] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [codes, setCodes] = useState([]);

  const [settings, setSettings] = useState({
    maintenanceMode: false,
    maintenanceMessage: "NEXORA is under maintenance.",
    aiEnabled: true,
    siteName: "NEXORA",
    announcement: {
      enabled: false,
      title: "",
      message: "",
      expiresAt: null
    }
  });

  const [codePoints, setCodePoints] = useState("100");
  const [codeQuantity, setCodeQuantity] = useState("1");
  const [generatedCodes, setGeneratedCodes] = useState([]);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getAdminUsers(),
        getPointsOrders(),
        getSubscriptionRequests(),
        getActivationCodes(),
        getAdminSettings()
      ]);

      const [u, o, s, c, p] = results;

      if (u.status === "fulfilled") {
        setUsers(u.value.users || []);
      }

      if (o.status === "fulfilled") {
        setOrders(o.value.orders || []);
      }

      if (s.status === "fulfilled") {
        setRequests(s.value.requests || []);
      }

      if (c.status === "fulfilled") {
        setCodes(c.value.codes || []);
      }

      if (p.status === "fulfilled") {
        setSettings((old) => ({
          ...old,
          ...(p.value.settings || {})
        }));
      }

      const failed = results.filter(
        (item) => item.status === "rejected"
      );

      if (failed.length === results.length) {
        throw new Error(
          "تعذر تحميل لوحة التحكم. تأكد من إعدادات الخادم وصلاحيات المالك."
        );
      }

      if (failed.length > 0) {
        setError(
          "تم تحميل بعض البيانات، لكن هناك أقسام لم يتم تحميلها. حاول التحديث."
        );
      }
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء التحميل.");
    } finally {
      setLoading(false);
    }
  }

  // التحقق من المالك قبل تحميل بيانات لوحة التحكم
  useEffect(() => {
    let active = true;

    async function initializeAdmin() {
      try {
        await verifyAdminAccess();

        if (!active) return;

        setAuthorized(true);
        await loadDashboard();
      } catch (err) {
        if (!active) return;

        setAuthorized(false);
        setError(
          err.message || "ليس لديك صلاحية دخول لوحة التحكم."
        );
        setLoading(false);
      }
    }

    initializeAdmin();

    return () => {
      active = false;
    };
  }, []);

  function notify(message) {
    setNotice(message);
    setError("");
  }

  async function runAction(callback, successMessage) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await callback();
      notify(successMessage);
      await loadDashboard();
    } catch (err) {
      setError(err.message || "تعذر تنفيذ العملية.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUser(uid, action) {
    const label = action === "suspend" ? "تعليق" : "تفعيل";

    if (!window.confirm(`هل تريد ${label} هذا الحساب؟`)) return;

    await runAction(
      () => manageUser(uid, action),
      "تم إرسال العملية بنجاح."
    );
  }

  async function handlePoints(orderId, decision) {
    const label = decision === "approve" ? "الموافقة" : "الرفض";

    if (!window.confirm(`هل تريد ${label} طلب النقاط؟`)) return;

    await runAction(
      () => reviewPointsOrder(orderId, decision),
      decision === "approve"
        ? "تمت الموافقة وإضافة النقاط."
        : "تم رفض الطلب."
    );
  }

  async function handleSubscription(id, action) {
    const label = action === "approve" ? "الموافقة" : "الرفض";

    if (!window.confirm(`هل تريد ${label} طلب الاشتراك؟`)) return;

    await runAction(
      () => reviewSubscription(id, action),
      action === "approve"
        ? "تم تفعيل الاشتراك."
        : "تم رفض طلب الاشتراك."
    );
  }

  async function handleCreateCodes(event) {
    event.preventDefault();

    setBusy(true);
    setError("");
    setNotice("");
    setGeneratedCodes([]);

    try {
      const result = await createActivationCodes({
        points: Number(codePoints),
        quantity: Number(codeQuantity),
        maxUses: 1
      });

      setGeneratedCodes(result.codes || []);
      notify(
        "تم إنشاء الأكواد. احتفظ بها الآن لأنها تظهر لك مرة واحدة."
      );

      await loadDashboard();
    } catch (err) {
      setError(err.message || "تعذر إنشاء الأكواد.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCode(codeId, action) {
    const labels = {
      enable: "تفعيل",
      disable: "تعطيل",
      revoke: "إلغاء نهائي"
    };

    if (!window.confirm(`هل تريد ${labels[action]} هذا الكود؟`)) return;

    await runAction(
      () => manageActivationCode(codeId, action),
      "تم تحديث حالة الكود."
    );
  }

  async function handleSaveSettings(event) {
    event.preventDefault();

    await runAction(
      () => saveAdminSettings(settings),
      "تم حفظ إعدادات المنصة."
    );
  }

  const pendingOrders = orders.filter(
    (item) => item.status === "pending"
  ).length;

  const pendingSubscriptions = requests.filter(
    (item) => item.status === "pending"
  ).length;

  const card = {
    background: "#11172a",
    border: "1px solid #28344d",
    borderRadius: "15px",
    padding: "17px",
    marginBottom: "14px"
  };

  const button = {
    border: "1px solid #454568",
    borderRadius: "9px",
    padding: "9px 12px",
    background: "#20233b",
    color: "white",
    cursor: "pointer",
    margin: "3px",
    fontSize: "12px"
  };

  const input = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    margin: "8px 0 14px",
    borderRadius: "9px",
    border: "1px solid #38425b",
    background: "#090e1c",
    color: "white",
    fontSize: "14px"
  };

  function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString("ar-EG");
  }

  function statusLabel(status) {
    const labels = {
      pending: "قيد المراجعة",
      approved: "مقبول",
      rejected: "مرفوض",
      active: "نشط",
      suspended: "موقوف"
    };

    return labels[status] || status || "—";
  }

  function renderUsers() {
    return users.map((user) => (
      <article style={card} key={user.uid}>
        <strong>{user.email || "مستخدم بدون بريد"}</strong>

        <p style={{ color: "#9da9c3", fontSize: 12 }}>
          UID: {user.uid}
        </p>

        <p>الرصيد: {user.points || 0} نقطة</p>
        <p>الحالة: {statusLabel(user.status)}</p>

        <button
          style={button}
          disabled={busy}
          onClick={() => handleUser(
            user.uid,
            user.status === "suspended" ? "activate" : "suspend"
          )}
        >
          {user.status === "suspended"
            ? "إعادة تفعيل الحساب"
            : "تعليق الحساب"}
        </button>
      </article>
    ));
  }

  function renderOrders() {
    return orders.map((order) => (
      <article style={card} key={order.orderId}>
        <strong>{order.email}</strong>

        <p>النقاط: {order.points}</p>
        <p>المبلغ: {order.amount} {order.currency || "EGP"}</p>
        <p>بيانات التحويل: {order.paymentReference}</p>
        <p>الحالة: {statusLabel(order.status)}</p>

        <p style={{ color: "#8995b0", fontSize: 12 }}>
          {formatDate(order.createdAt)}
        </p>

        {order.status === "pending" && (
          <>
            <button
              style={button}
              disabled={busy}
              onClick={() => handlePoints(order.orderId, "approve")}
            >
              موافقة وإضافة النقاط
            </button>

            <button
              style={{ ...button, borderColor: "#8b3d50" }}
              disabled={busy}
              onClick={() => handlePoints(order.orderId, "reject")}
            >
              رفض الطلب
            </button>
          </>
        )}
      </article>
    ));
  }

  function renderSubscriptions() {
    return requests.map((request) => (
      <article style={card} key={request.id}>
        <strong>{request.email}</strong>

        <p>الباقة: {request.planName}</p>
        <p>السعر: {request.price} جنيه</p>
        <p>المدة: {request.durationDays} يوم</p>
        <p>النقاط: {request.points}</p>
        <p>بيانات التحويل: {request.paymentReference}</p>
        <p>الحالة: {statusLabel(request.status)}</p>

        {request.status === "pending" && (
          <>
            <button
              style={button}
              disabled={busy}
              onClick={() => handleSubscription(request.id, "approve")}
            >
              موافقة وتفعيل
            </button>

            <button
              style={{ ...button, borderColor: "#8b3d50" }}
              disabled={busy}
              onClick={() => handleSubscription(request.id, "reject")}
            >
              رفض
            </button>
          </>
        )}
      </article>
    ));
  }

  function renderCodes() {
    return (
      <>
        <form style={card} onSubmit={handleCreateCodes}>
          <h3>إنشاء أكواد تفعيل جديدة</h3>

          <label>عدد النقاط لكل كود</label>

          <input
            style={input}
            type="number"
            min="1"
            max="10000000"
            value={codePoints}
            onChange={(e) => setCodePoints(e.target.value)}
          />

          <label>عدد الأكواد</label>

          <input
            style={input}
            type="number"
            min="1"
            max="100"
            value={codeQuantity}
            onChange={(e) => setCodeQuantity(e.target.value)}
          />

          <button style={button} disabled={busy}>
            إنشاء الأكواد
          </button>
        </form>

        {generatedCodes.length > 0 && (
          <section style={card}>
            <h3>الأكواد الجديدة - احفظها الآن</h3>

            {generatedCodes.map((code, index) => {
              const value =
                typeof code === "string" ? code : code.code;

              return (
                <p key={index} style={{ wordBreak: "break-all" }}>
                  {value}

                  <button
                    style={button}
                    onClick={() => {
                      if (navigator.clipboard?.writeText) {
                        navigator.clipboard.writeText(value);
                        notify("تم نسخ الكود.");
                      } else {
                        setError("تعذر النسخ تلقائيًا من هذا المتصفح.");
                      }
                    }}
                  >
                    نسخ
                  </button>
                </p>
              );
            })}
          </section>
        )}

        {codes.map((code) => (
          <article style={card} key={code.id}>
            <strong>كود تفعيل</strong>

            <p>النقاط: {code.points}</p>
            <p>الاستخدامات: {code.uses || 0} / {code.maxUses}</p>

            <p>
              الحالة: {
                code.revoked
                  ? "ملغي نهائيًا"
                  : code.enabled
                    ? "مفعّل"
                    : "معطّل"
              }
            </p>

            {!code.revoked && (
              <>
                <button
                  style={button}
                  disabled={busy}
                  onClick={() => handleCode(
                    code.id,
                    code.enabled ? "disable" : "enable"
                  )}
                >
                  {code.enabled ? "تعطيل" : "تفعيل"}
                </button>

                <button
                  style={{ ...button, borderColor: "#8b3d50" }}
                  disabled={busy}
                  onClick={() => handleCode(code.id, "revoke")}
                >
                  إلغاء نهائي
                </button>
              </>
            )}
          </article>
        ))}
      </>
    );
  }

  function renderSettings() {
    return (
      <form style={card} onSubmit={handleSaveSettings}>
        <h3>إعدادات المنصة</h3>

        <label>اسم الموقع</label>

        <input
          style={input}
          value={settings.siteName || ""}
          onChange={(e) => setSettings({
            ...settings,
            siteName: e.target.value
          })}
        />

        <label>
          <input
            type="checkbox"
            checked={settings.maintenanceMode === true}
            onChange={(e) => setSettings({
              ...settings,
              maintenanceMode: e.target.checked
            })}
          />
          وضع الصيانة
        </label>

        <br />

        <label>
          <input
            type="checkbox"
            checked={settings.aiEnabled !== false}
            onChange={(e) => setSettings({
              ...settings,
              aiEnabled: e.target.checked
            })}
          />
          تشغيل المساعد الذكي
        </label>

        <label>رسالة الصيانة</label>

        <textarea
          style={{ ...input, minHeight: 90 }}
          value={settings.maintenanceMessage || ""}
          onChange={(e) => setSettings({
            ...settings,
            maintenanceMessage: e.target.value
          })}
        />

        <h3>الإعلان العام</h3>

        <label>
          <input
            type="checkbox"
            checked={settings.announcement?.enabled === true}
            onChange={(e) => setSettings({
              ...settings,
              announcement: {
                ...settings.announcement,
                enabled: e.target.checked
              }
            })}
          />
          عرض الإعلان
        </label>

        <label>عنوان الإعلان</label>

        <input
          style={input}
          value={settings.announcement?.title || ""}
          onChange={(e) => setSettings({
            ...settings,
            announcement: {
              ...settings.announcement,
              title: e.target.value
            }
          })}
        />

        <label>نص الإعلان</label>

        <textarea
          style={{ ...input, minHeight: 90 }}
          value={settings.announcement?.message || ""}
          onChange={(e) => setSettings({
            ...settings,
            announcement: {
              ...settings.announcement,
              message: e.target.value
            }
          })}
        />

        <button style={button} disabled={busy}>
          حفظ الإعدادات
        </button>
      </form>
    );
  }

  // لا تعرض لوحة التحكم قبل نجاح التحقق من المالك
  if (!loading && !authorized) {
    return (
      <main
        dir="rtl"
        style={{
          minHeight: "100vh",
          background: "#080c18",
          color: "#f2f5ff",
          display: "grid",
          placeItems: "center",
          padding: 20,
          textAlign: "center",
          fontFamily: "Arial, sans-serif"
        }}
      >
        <div>
          <h2>NEXORA</h2>
          <p>
            {error || "ليس لديك صلاحية الوصول إلى لوحة التحكم."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      style={{
        minHeight: "100vh",
        background: "#080c18",
        color: "#f2f5ff",
        padding: "18px 13px",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <div style={{ maxWidth: 950, margin: "auto" }}>
        <header
          style={{
            ...card,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10
          }}
        >
          <div>
            <h1 style={{ margin: 0, letterSpacing: 3 }}>
              NEXORA
            </h1>

            <p style={{ color: "#00d4ff", fontSize: 11 }}>
              OWNER CONTROL CENTER
            </p>
          </div>

          <button style={button} onClick={loadDashboard}>
            تحديث البيانات
          </button>
        </header>

        <nav
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 7,
            marginBottom: 18
          }}
        >
          {sections.map(([id, label]) => (
            <button
              key={id}
              style={{
                ...button,
                background: section === id
                  ? "linear-gradient(120deg,#7438b8,#087f9c)"
                  : "#151b2d",
                borderColor: section === id
                  ? "#00d4ff"
                  : "#28344d"
              }}
              onClick={() => setSection(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        {error && (
          <div style={{ ...card, color: "#ff8585" }}>
            {error}
          </div>
        )}

        {notice && (
          <div style={{ ...card, color: "#6de6c1" }}>
            {notice}
          </div>
        )}

        {loading ? (
          <div style={card}>
            جاري تحميل لوحة التحكم...
          </div>
        ) : (
          <>
            {section === "overview" && (
              <>
                <h2>نظرة عامة</h2>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(135px,1fr))",
                    gap: 10
                  }}
                >
                  {[
                    ["المستخدمون", users.length],
                    ["طلبات النقاط المعلقة", pendingOrders],
                    ["طلبات الاشتراك المعلقة", pendingSubscriptions],
                    ["أكواد التفعيل", codes.length]
                  ].map(([label, value]) => (
                    <div style={card} key={label}>
                      <p style={{ color: "#a5b2ce", fontSize: 12 }}>
                        {label}
                      </p>

                      <strong
                        style={{
                          fontSize: 28,
                          color: "#00d4ff"
                        }}
                      >
                        {value}
                      </strong>
                    </div>
                  ))}
                </div>

                <p style={{ color: "#9da9c3" }}>
                  من هنا تقدر تدير حسابات المستخدمين والطلبات وإعدادات المنصة.
                </p>
              </>
            )}

            {section === "users" && (
              <>
                <h2>إدارة المستخدمين</h2>
                {users.length
                  ? renderUsers()
                  : <p>لا يوجد مستخدمون لعرضهم.</p>}
              </>
            )}

            {section === "points" && (
              <>
                <h2>طلبات شراء النقاط</h2>
                {orders.length
                  ? renderOrders()
                  : <p>لا توجد طلبات.</p>}
              </>
            )}

            {section === "subscriptions" && (
              <>
                <h2>طلبات الاشتراكات</h2>
                {requests.length
                  ? renderSubscriptions()
                  : <p>لا توجد طلبات.</p>}
              </>
            )}

            {section === "codes" && renderCodes()}

            {section === "settings" && renderSettings()}
          </>
        )}

        <footer
          style={{
            textAlign: "center",
            color: "#68738e",
            padding: "25px 5px",
            fontSize: 11
          }}
        >
          NEXORA OWNER PANEL · SECURE SERVER AUTHORIZATION
        </footer>
      </div>
    </main>
  );
}
