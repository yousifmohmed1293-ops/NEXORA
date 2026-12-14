
import React, { useEffect, useState } from "react";

import {
  verifyAdminAccess,
  getAdminUsers,
  manageUser,
  adjustUserPoints,
  getPointsOrders,
  reviewPointsOrder,
  getPointsPackages,
  savePointsPackages,
  getSubscriptionRequests,
  reviewSubscription,
  getSubscriptionPlans,
  saveSubscriptionPlans,
  getActivationCodes,
  createActivationCodes,
  manageActivationCode,
  getAdminSettings,
  saveAdminSettings,
  getPaymentSettings,
  savePaymentSettings,
  getBranding,
  saveBranding,
  getAdminTools,
  saveAdminTools,
  getAdminAudit
} from "../services/adminService.js";

const sections = [
  ["overview", "الرئيسية"],
  ["users", "المستخدمون"],
  ["points", "طلبات النقاط"],
  ["packages", "باقات النقاط"],
  ["subscriptions", "طلبات الاشتراك"],
  ["plans", "خطط الاشتراك"],
  ["codes", "أكواد التفعيل"],
  ["payments", "طرق الدفع"],
  ["tools", "إدارة الأدوات"],
  ["branding", "هوية الموقع"],
  ["settings", "إعدادات الموقع"],
  ["audit", "سجل العمليات"]
];

const defaultSettings = {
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
};

const defaultBranding = {
  siteName: "NEXORA",
  tagline: "THE NEXT LEVEL OF INTELLIGENCE",
  logoUrl: "",
  primaryColor: "#A855F7",
  secondaryColor: "#00D4FF"
};

const cardStyle = {
  background: "#11172a",
  border: "1px solid #28344d",
  borderRadius: 15,
  padding: 17,
  marginBottom: 14
};

const buttonStyle = {
  border: "1px solid #454568",
  borderRadius: 9,
  padding: "10px 13px",
  background: "#20233b",
  color: "white",
  cursor: "pointer",
  margin: 3,
  fontSize: 13
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: 12,
  margin: "8px 0 14px",
  borderRadius: 9,
  border: "1px solid #38425b",
  background: "#090e1c",
  color: "white",
  fontSize: 14
};

function formatDate(value) {
  if (!value) return "—";

  const date = value?.toDate
    ? value.toDate()
    : new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("ar-EG");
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
  const [packages, setPackages] = useState([]);
  const [plans, setPlans] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [tools, setTools] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [settings, setSettings] = useState(defaultSettings);
  const [branding, setBranding] = useState(defaultBranding);

  const [codePoints, setCodePoints] = useState("100");
  const [codeQuantity, setCodeQuantity] = useState("1");
  const [generatedCodes, setGeneratedCodes] = useState([]);

  const [adjustment, setAdjustment] = useState({
    uid: "",
    points: "",
    reason: ""
  });

  const [packageDraft, setPackageDraft] = useState({
    id: "",
    name: "",
    points: "100",
    price: "10",
    enabled: true
  });

  const [planDraft, setPlanDraft] = useState({
    id: "",
    name: "",
    description: "",
    price: "0",
    durationDays: "30",
    points: "0",
    enabled: true
  });

  const [paymentDraft, setPaymentDraft] = useState({
    id: "",
    name: "",
    accountName: "",
    accountNumber: "",
    instructions: "",
    enabled: true
  });

  const [toolDraft, setToolDraft] = useState({
    id: "",
    name: "",
    category: "",
    description: "",
    enabled: true,
    isFree: true,
    price: "0",
    pointsCost: "0",
    dailyLimit: "0"
  });

  function notify(message) {
    setNotice(message);
    setError("");
  }

  async function saveAudit(action, targetId = "", details = "") {
    try {
      const { default: api } = await import(
        "../services/apiClient.js"
      );

      await api.post("/admin/audit", {
        action,
        targetId,
        details
      });
    } catch {
      // لا نلغي العملية الأساسية إذا تعذر تسجيل السجل.
    }
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      getAdminUsers(),
      getPointsOrders(),
      getSubscriptionRequests(),
      getActivationCodes(),
      getAdminSettings(),
      getPointsPackages(),
      getSubscriptionPlans(),
      getPaymentSettings(),
      getBranding(),
      getAdminTools(),
      getAdminAudit()
    ]);

    const [
      u, o, s, c, p, pp, pl, pm, b, t, a
    ] = results;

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
      const saved = p.value.settings || {};

      setSettings({
        ...defaultSettings,
        ...saved,
        announcement: {
          ...defaultSettings.announcement,
          ...(saved.announcement || {})
        }
      });
    }

    if (pp.status === "fulfilled") {
      setPackages(pp.value.packages || []);
    }

    if (pl.status === "fulfilled") {
      setPlans(pl.value.plans || []);
    }

    if (pm.status === "fulfilled") {
      setPaymentMethods(
        pm.value.settings?.methods || []
      );
    }

    if (b.status === "fulfilled") {
      setBranding({
        ...defaultBranding,
        ...(b.value.branding || {})
      });
    }

    if (t.status === "fulfilled") {
      setTools(t.value.tools || []);
    }

    if (a.status === "fulfilled") {
      setAuditLogs(a.value.logs || []);
    }

    const failed = results.filter(
      (item) => item.status === "rejected"
    );

    if (failed.length === results.length) {
      setError("تعذر تحميل بيانات لوحة التحكم.");
    } else if (failed.length > 0) {
      setError(
        "بعض الأقسام لم يتم تحميلها. حاول تحديث البيانات."
      );
    }

    setLoading(false);
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        await verifyAdminAccess();

        if (!active) return;

        setAuthorized(true);
        await loadDashboard();
      } catch (err) {
        if (!active) return;

        setAuthorized(false);
        setError(
          err.message ||
          "ليس لديك صلاحية دخول لوحة التحكم."
        );
        setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, []);

  async function runAction(callback, successMessage) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await callback();
      notify(successMessage);
      await loadDashboard();
    } catch (err) {
      setError(
        err.message || "تعذر تنفيذ العملية."
      );
    } finally {
      setBusy(false);
    }
  }

  function field(label, value, onChange, type = "text") {
    return (
      <label
        style={{
          display: "block",
          color: "#cbd5ec"
        }}
      >
        {label}
        <input
          style={inputStyle}
          type={type}
          value={value ?? ""}
          onChange={(event) =>
            onChange(event.target.value)
          }
        />
      </label>
    );
  }

  function toggle(label, checked, onChange) {
    return (
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 9,
          margin: "12px 0",
          color: "#d7e0f4"
        }}
      >
        <input
          type="checkbox"
          checked={checked === true}
          onChange={(event) =>
            onChange(event.target.checked)
          }
        />
        {label}
      </label>
    );
  }

  function removeItem(setter, id, label) {
    if (!window.confirm(`هل تريد حذف ${label}؟`)) {
      return;
    }

    setter((old) =>
      old.filter((item) => item.id !== id)
    );

    notify(
      "تم الحذف من القائمة. احفظ التغييرات لتأكيده."
    );
  }

  async function handleUser(uid, action) {
    const label =
      action === "suspend" ? "تعليق" : "تفعيل";

    if (!window.confirm(
      `هل تريد ${label} هذا الحساب؟`
    )) return;

    await runAction(async () => {
      await manageUser(uid, action);

      await saveAudit(
        action === "suspend"
          ? "تعليق مستخدم"
          : "تفعيل مستخدم",
        uid
      );
    }, "تم تحديث حالة الحساب.");
  }

  async function handlePoints(orderId, decision) {
    const label =
      decision === "approve" ? "الموافقة" : "الرفض";

    if (!window.confirm(
      `هل تريد ${label} طلب النقاط؟`
    )) return;

    await runAction(async () => {
      await reviewPointsOrder(orderId, decision);

      await saveAudit(
        "مراجعة طلب نقاط",
        orderId,
        decision
      );
    },
    decision === "approve"
      ? "تمت الموافقة وإضافة النقاط."
      : "تم رفض الطلب.");
  }

  async function handleSubscription(id, action) {
    const label =
      action === "approve" ? "الموافقة" : "الرفض";

    if (!window.confirm(
      `هل تريد ${label} طلب الاشتراك؟`
    )) return;

    await runAction(async () => {
      await reviewSubscription(id, action);

      await saveAudit(
        "مراجعة اشتراك",
        id,
        action
      );
    },
    action === "approve"
      ? "تمت الموافقة على الاشتراك."
      : "تم رفض طلب الاشتراك.");
  }

  async function handleCreateCodes(event) {
    event.preventDefault();

    const points = Number(codePoints);
    const quantity = Number(codeQuantity);

    if (
      !Number.isSafeInteger(points) ||
      points < 1 ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      setError(
        "أدخل عدد نقاط صحيحًا وعدد أكواد من 1 إلى 100."
      );
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    setGeneratedCodes([]);

    try {
      const result = await createActivationCodes({
        points,
        quantity,
        maxUses: 1
      });

      setGeneratedCodes(result.codes || []);

      notify(
        "تم إنشاء الأكواد. احتفظ بها الآن لأنها تظهر مرة واحدة."
      );

      await saveAudit(
        "إنشاء أكواد تفعيل",
        "",
        `العدد: ${quantity}`
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.message || "تعذر إنشاء الأكواد."
      );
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

    if (!window.confirm(
      `هل تريد ${labels[action]} هذا الكود؟`
    )) return;

    await runAction(async () => {
      await manageActivationCode(codeId, action);

      await saveAudit(
        "إدارة كود تفعيل",
        codeId,
        action
      );
    }, "تم تحديث حالة الكود.");
  }

  async function handleSaveSettings(event) {
    event.preventDefault();

    await runAction(async () => {
      await saveAdminSettings(settings);
      await saveAudit("تعديل إعدادات المنصة");
    }, "تم حفظ إعدادات المنصة.");
  }

  async function handleSaveBranding(event) {
    event.preventDefault();

    await runAction(async () => {
      await saveBranding(branding);
      await saveAudit("تعديل الهوية البصرية");
    }, "تم حفظ الهوية البصرية.");
  }

  async function handleSavePackages(event) {
    event.preventDefault();

    await runAction(async () => {
      await savePointsPackages(packages);
      await saveAudit("تعديل باقات النقاط");
    }, "تم حفظ باقات النقاط.");
  }

  async function handleSavePlans(event) {
    event.preventDefault();

    await runAction(async () => {
      await saveSubscriptionPlans(plans);
      await saveAudit("تعديل خطط الاشتراك");
    }, "تم حفظ خطط الاشتراك.");
  }

  async function handleSavePayments(event) {
    event.preventDefault();

    await runAction(async () => {
      await savePaymentSettings(paymentMethods);
      await saveAudit("تعديل طرق الدفع");
    }, "تم حفظ طرق الدفع.");
  }

  async function handleSaveTools(event) {
    event.preventDefault();

    await runAction(async () => {
      await saveAdminTools(tools);
      await saveAudit("تعديل قائمة الأدوات");
    }, "تم حفظ إعدادات الأدوات.");
  }

  async function handleAdjustPoints(event) {
    event.preventDefault();

    const points = Number(adjustment.points);

    if (
      !adjustment.uid.trim() ||
      !Number.isSafeInteger(points) ||
      points === 0 ||
      adjustment.reason.trim().length < 3
    ) {
      setError(
        "أدخل UID صحيحًا وعدد نقاط وسببًا واضحًا."
      );
      return;
    }

    if (!window.confirm(
      "هل تريد تنفيذ تعديل رصيد هذا المستخدم؟"
    )) return;

    await runAction(async () => {
      await adjustUserPoints(
        adjustment.uid.trim(),
        points,
        adjustment.reason.trim()
      );

      await saveAudit(
        "تعديل رصيد مستخدم",
        adjustment.uid,
        `${points} نقطة`
      );

      setAdjustment({
        uid: "",
        points: "",
        reason: ""
      });
    }, "تم تعديل رصيد المستخدم.");
  }

  function addPackage(event) {
    event.preventDefault();

    const item = {
      id: packageDraft.id.trim(),
      name: packageDraft.name.trim(),
      points: Number(packageDraft.points),
      price: Number(packageDraft.price),
      enabled: packageDraft.enabled
    };

    if (
      !/^[a-zA-Z0-9_-]{1,50}$/.test(item.id) ||
      !item.name ||
      item.name.length > 80 ||
      !Number.isSafeInteger(item.points) ||
      item.points < 1 ||
      item.points > 10000000 ||
      !Number.isSafeInteger(item.price) ||
      item.price < 1 ||
      item.price > 10000000 ||
      packages.some((p) => p.id === item.id)
    ) {
      setError(
        "راجع بيانات الباقة وتأكد أن المعرف غير مكرر."
      );
      return;
    }

    setPackages((old) => [...old, item]);

    setPackageDraft({
      id: "",
      name: "",
      points: "100",
      price: "10",
      enabled: true
    });

    setError("");
    notify(
      "أضيفت الباقة. اضغط حفظ التغييرات لتسجيلها."
    );
  }

  function addPlan(event) {
    event.preventDefault();

    const item = {
      id: planDraft.id.trim(),
      name: planDraft.name.trim(),
      description: planDraft.description.trim(),
      price: Number(planDraft.price),
      durationDays: Number(planDraft.durationDays),
      points: Number(planDraft.points),
      enabled: planDraft.enabled
    };

    if (
      !/^[a-z0-9_-]{2,50}$/.test(item.id) ||
      !item.name ||
      item.name.length > 80 ||
      item.description.length > 500 ||
      !Number.isSafeInteger(item.price) ||
      item.price < 0 ||
      !Number.isSafeInteger(item.durationDays) ||
      item.durationDays < 1 ||
      item.durationDays > 3650 ||
      !Number.isSafeInteger(item.points) ||
      item.points < 0 ||
      plans.some((p) => p.id === item.id)
    ) {
      setError(
        "راجع بيانات الخطة ومعرفها."
      );
      return;
    }

    setPlans((old) => [...old, item]);

    setPlanDraft({
      id: "",
      name: "",
      description: "",
      price: "0",
      durationDays: "30",
      points: "0",
      enabled: true
    });

    setError("");
    notify("أضيفت الخطة. اضغط حفظ التغييرات.");
  }

  function addPaymentMethod(event) {
    event.preventDefault();

    const item = {
      ...paymentDraft,
      id: paymentDraft.id.trim(),
      name: paymentDraft.name.trim(),
      accountName: paymentDraft.accountName.trim(),
      accountNumber: paymentDraft.accountNumber.trim(),
      instructions: paymentDraft.instructions.trim()
    };

    if (
      !/^[a-z0-9_-]{2,40}$/.test(item.id) ||
      item.name.length < 2 ||
      item.name.length > 60 ||
      item.accountName.length > 100 ||
      !item.accountNumber ||
      item.accountNumber.length > 40 ||
      item.instructions.length > 500 ||
      paymentMethods.some((p) => p.id === item.id)
    ) {
      setError("راجع بيانات وسيلة الدفع ومعرفها.");
      return;
    }

    setPaymentMethods((old) => [...old, item]);

    setPaymentDraft({
      id: "",
      name: "",
      accountName: "",
      accountNumber: "",
      instructions: "",
      enabled: true
    });

    setError("");
    notify("أضيفت وسيلة الدفع. اضغط حفظ التغييرات.");
  }

  function addTool(event) {
    event.preventDefault();

    const item = {
      ...toolDraft,
      id: toolDraft.id.trim(),
      name: toolDraft.name.trim(),
      category: toolDraft.category.trim(),
      description: toolDraft.description.trim(),
      price: Number(toolDraft.price),
      pointsCost: Number(toolDraft.pointsCost),
      dailyLimit: Number(toolDraft.dailyLimit)
    };

    if (
      !/^[a-z0-9_-]{2,50}$/.test(item.id) ||
      !item.name ||
      item.name.length > 80 ||
      !item.category ||
      item.category.length > 60 ||
      item.description.length > 500 ||
      !Number.isSafeInteger(item.price) ||
      item.price < 0 ||
      !Number.isSafeInteger(item.pointsCost) ||
      item.pointsCost < 0 ||
      !Number.isSafeInteger(item.dailyLimit) ||
      item.dailyLimit < 0 ||
      item.dailyLimit > 100000 ||
      tools.some((t) => t.id === item.id)
    ) {
      setError("راجع بيانات الأداة ومعرفها.");
      return;
    }

    setTools((old) => [...old, item]);

    setToolDraft({
      id: "",
      name: "",
      category: "",
      description: "",
      enabled: true,
      isFree: true,
      price: "0",
      pointsCost: "0",
      dailyLimit: "0"
    });

    setError("");
    notify("أضيفت الأداة. اضغط حفظ التغييرات.");
  }

  function renderUsers() {
    return (
      <>
        <section style={cardStyle}>
          <h3>تعديل رصيد مستخدم</h3>

          <form onSubmit={handleAdjustPoints}>
            {field(
              "UID المستخدم",
              adjustment.uid,
              (v) => setAdjustment({
                ...adjustment,
                uid: v
              })
            )}

            {field(
              "عدد النقاط (السالب للخصم)",
              adjustment.points,
              (v) => setAdjustment({
                ...adjustment,
                points: v
              }),
              "number"
            )}

            {field(
              "سبب التعديل",
              adjustment.reason,
              (v) => setAdjustment({
                ...adjustment,
                reason: v
              })
            )}

            <button
              style={buttonStyle}
              disabled={busy}
            >
              تنفيذ تعديل الرصيد
            </button>
          </form>
        </section>

        <h3>قائمة المستخدمين ({users.length})</h3>

        {users.map((user) => (
          <article
            style={cardStyle}
            key={user.uid}
          >
            <strong>
              {user.email || "مستخدم بدون بريد"}
            </strong>

            <p style={{ color: "#9da9c3", fontSize: 12 }}>
              UID: {user.uid}
            </p>

            <p>الرصيد: {user.points || 0} نقطة</p>
            <p>الحالة: {statusLabel(user.status)}</p>

            <button
              style={buttonStyle}
              disabled={busy}
              onClick={() => handleUser(
                user.uid,
                user.status === "suspended"
                  ? "activate"
                  : "suspend"
              )}
            >
              {user.status === "suspended"
                ? "إعادة تفعيل الحساب"
                : "تعليق الحساب"}
            </button>
          </article>
        ))}

        {!users.length && (
          <p>لا يوجد مستخدمون لعرضهم.</p>
        )}
      </>
    );
  }

  function renderOrders() {
    return (
      <>
        {orders.map((order) => (
          <article
            style={cardStyle}
            key={order.orderId}
          >
            <strong>{order.email}</strong>

            <p>النقاط: {order.points}</p>
            <p>
              المبلغ: {order.amount} {order.currency || "EGP"}
            </p>
            <p>بيانات التحويل: {order.paymentReference}</p>
            <p>الحالة: {statusLabel(order.status)}</p>

            <p style={{ color: "#8995b0", fontSize: 12 }}>
              {formatDate(order.createdAt)}
            </p>

            {order.status === "pending" && (
              <>
                <button
                  style={buttonStyle}
                  disabled={busy}
                  onClick={() =>
                    handlePoints(order.orderId, "approve")
                  }
                >
                  موافقة وإضافة النقاط
                </button>

                <button
                  style={{
                    ...buttonStyle,
                    borderColor: "#8b3d50"
                  }}
                  disabled={busy}
                  onClick={() =>
                    handlePoints(order.orderId, "reject")
                  }
                >
                  رفض الطلب
                </button>
              </>
            )}
          </article>
        ))}

        {!orders.length && (
          <p>لا توجد طلبات نقاط.</p>
        )}
      </>
    );
  }

  function renderPackages() {
    return (
      <>
        <form
          style={cardStyle}
          onSubmit={addPackage}
        >
          <h3>إضافة باقة نقاط</h3>

          {field(
            "معرف الباقة بالإنجليزية",
            packageDraft.id,
            (v) => setPackageDraft({
              ...packageDraft,
              id: v
            })
          )}

          {field(
            "اسم الباقة",
            packageDraft.name,
            (v) => setPackageDraft({
              ...packageDraft,
              name: v
            })
          )}

          {field(
            "عدد النقاط",
            packageDraft.points,
            (v) => setPackageDraft({
              ...packageDraft,
              points: v
            }),
            "number"
          )}

          {field(
            "السعر بالجنيه",
            packageDraft.price,
            (v) => setPackageDraft({
              ...packageDraft,
              price: v
            }),
            "number"
          )}

          {toggle(
            "الباقة متاحة للشراء",
            packageDraft.enabled,
            (v) => setPackageDraft({
              ...packageDraft,
              enabled: v
            })
          )}

          <button style={buttonStyle}>
            إضافة الباقة للقائمة
          </button>
        </form>

        <form onSubmit={handleSavePackages}>
          <h3>الباقات الحالية</h3>

          {packages.map((item) => (
            <article
              style={cardStyle}
              key={item.id}
            >
              <strong>{item.name}</strong>

              {field(
                "اسم الباقة",
                item.name,
                (v) => setPackages((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, name: v }
                      : p
                  )
                )
              )}

              {field(
                "النقاط",
                item.points,
                (v) => setPackages((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, points: Number(v) }
                      : p
                  )
                ),
                "number"
              )}

              {field(
                "السعر بالجنيه",
                item.price,
                (v) => setPackages((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, price: Number(v) }
                      : p
                  )
                ),
                "number"
              )}

              {toggle(
                "متاحة",
                item.enabled,
                (v) => setPackages((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, enabled: v }
                      : p
                  )
                )
              )}

              <button
                type="button"
                style={{
                  ...buttonStyle,
                  borderColor: "#8b3d50"
                }}
                onClick={() =>
                  removeItem(setPackages, item.id, "الباقة")
                }
              >
                حذف الباقة
              </button>
            </article>
          ))}

          <button
            style={buttonStyle}
            disabled={busy}
          >
            حفظ باقات النقاط
          </button>
        </form>
      </>
    );
  }

  function renderSubscriptions() {
    return (
      <>
        {requests.map((request) => (
          <article
            style={cardStyle}
            key={request.id}
          >
            <strong>{request.email}</strong>

            <p>الباقة: {request.planName}</p>
            <p>السعر: {request.price} جنيه</p>
            <p>المدة: {request.durationDays} يوم</p>
            <p>النقاط: {request.points}</p>
            <p>بيانات التحويل: {request.paymentReference}</p>
            <p>الحالة: {statusLabel(request.status)}</p>

            <p style={{ color: "#8995b0", fontSize: 12 }}>
              {formatDate(request.createdAt)}
            </p>

            {request.status === "pending" && (
              <>
                <button
                  style={buttonStyle}
                  disabled={busy}
                  onClick={() =>
                    handleSubscription(request.id, "approve")
                  }
                >
                  موافقة وتفعيل
                </button>

                <button
                  style={{
                    ...buttonStyle,
                    borderColor: "#8b3d50"
                  }}
                  disabled={busy}
                  onClick={() =>
                    handleSubscription(request.id, "reject")
                  }
                >
                  رفض
                </button>
              </>
            )}
          </article>
        ))}

        {!requests.length && (
          <p>لا توجد طلبات اشتراك.</p>
        )}
      </>
    );
  }

  function renderPlans() {
    return (
      <>
        <form
          style={cardStyle}
          onSubmit={addPlan}
        >
          <h3>إضافة خطة اشتراك</h3>

          {field(
            "المعرف (إنجليزي صغير)",
            planDraft.id,
            (v) => setPlanDraft({
              ...planDraft,
              id: v
            })
          )}

          {field(
            "اسم الخطة",
            planDraft.name,
            (v) => setPlanDraft({
              ...planDraft,
              name: v
            })
          )}

          {field(
            "الوصف",
            planDraft.description,
            (v) => setPlanDraft({
              ...planDraft,
              description: v
            })
          )}

          {field(
            "السعر بالجنيه",
            planDraft.price,
            (v) => setPlanDraft({
              ...planDraft,
              price: v
            }),
            "number"
          )}

          {field(
            "المدة بالأيام",
            planDraft.durationDays,
            (v) => setPlanDraft({
              ...planDraft,
              durationDays: v
            }),
            "number"
          )}

          {field(
            "النقاط المضافة مع الاشتراك",
            planDraft.points,
            (v) => setPlanDraft({
              ...planDraft,
              points: v
            }),
            "number"
          )}

          {toggle(
            "الخطة متاحة",
            planDraft.enabled,
            (v) => setPlanDraft({
              ...planDraft,
              enabled: v
            })
          )}

          <button style={buttonStyle}>
            إضافة الخطة
          </button>
        </form>

        <form onSubmit={handleSavePlans}>
          <h3>خطط الاشتراك الحالية</h3>

          {plans.map((item) => (
            <article
              style={cardStyle}
              key={item.id}
            >
              <strong>{item.name}</strong>

              {field(
                "اسم الخطة",
                item.name,
                (v) => setPlans((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, name: v }
                      : p
                  )
                )
              )}

              {field(
                "الوصف",
                item.description,
                (v) => setPlans((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, description: v }
                      : p
                  )
                )
              )}

              {field(
                "السعر",
                item.price,
                (v) => setPlans((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, price: Number(v) }
                      : p
                  )
                ),
                "number"
              )}

              {field(
                "المدة بالأيام",
                item.durationDays,
                (v) => setPlans((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, durationDays: Number(v) }
                      : p
                  )
                ),
                "number"
              )}

              {field(
                "النقاط",
                item.points,
                (v) => setPlans((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, points: Number(v) }
                      : p
                  )
                ),
                "number"
              )}

              {toggle(
                "متاحة",
                item.enabled,
                (v) => setPlans((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, enabled: v }
                      : p
                  )
                )
              )}

              <button
                type="button"
                style={{
                  ...buttonStyle,
                  borderColor: "#8b3d50"
                }}
                onClick={() =>
                  removeItem(setPlans, item.id, "الخطة")
                }
              >
                حذف الخطة
              </button>
            </article>
          ))}

          <button
            style={buttonStyle}
            disabled={busy}
          >
            حفظ خطط الاشتراك
          </button>
        </form>
      </>
    );
  }

  function renderCodes() {
    return (
      <>
        <form
          style={cardStyle}
          onSubmit={handleCreateCodes}
        >
          <h3>إنشاء أكواد تفعيل جديدة</h3>

          {field(
            "عدد النقاط لكل كود",
            codePoints,
            setCodePoints,
            "number"
          )}

          {field(
            "عدد الأكواد",
            codeQuantity,
            setCodeQuantity,
            "number"
          )}

          <button
            style={buttonStyle}
            disabled={busy}
          >
            إنشاء الأكواد
          </button>
        </form>

        {generatedCodes.length > 0 && (
          <section style={cardStyle}>
            <h3>الأكواد الجديدة - احفظها الآن</h3>

            {generatedCodes.map((code, index) => (
              <p
                key={index}
                style={{ wordBreak: "break-all" }}
              >
                {code}

                <button
                  type="button"
                  style={buttonStyle}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(code);
                      notify("تم نسخ الكود.");
                    } catch {
                      setError("تعذر النسخ تلقائيًا.");
                    }
                  }}
                >
                  نسخ
                </button>
              </p>
            ))}
          </section>
        )}

        {codes.map((code) => (
          <article
            style={cardStyle}
            key={code.id}
          >
            <strong>كود تفعيل</strong>

            <p>النقاط: {code.points}</p>

            <p>
              الاستخدامات: {code.uses || 0} / {code.maxUses}
            </p>

            <p>
              الحالة: {
                code.revoked
                  ? "ملغي نهائيًا"
                  : code.enabled
                    ? "مفعّل"
                    : "معطّل"
              }
            </p>

            <p>
              تاريخ الإنشاء: {formatDate(code.createdAt)}
            </p>

            {!code.revoked && (
              <>
                <button
                  style={buttonStyle}
                  disabled={busy}
                  onClick={() =>
                    handleCode(
                      code.id,
                      code.enabled ? "disable" : "enable"
                    )
                  }
                >
                  {code.enabled ? "تعطيل" : "تفعيل"}
                </button>

                <button
                  style={{
                    ...buttonStyle,
                    borderColor: "#8b3d50"
                  }}
                  disabled={busy}
                  onClick={() =>
                    handleCode(code.id, "revoke")
                  }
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

  function renderPayments() {
    return (
      <>
        <form
          style={cardStyle}
          onSubmit={addPaymentMethod}
        >
          <h3>إضافة وسيلة دفع</h3>

          {field(
            "المعرف بالإنجليزية",
            paymentDraft.id,
            (v) => setPaymentDraft({
              ...paymentDraft,
              id: v
            })
          )}

          {field(
            "اسم الوسيلة",
            paymentDraft.name,
            (v) => setPaymentDraft({
              ...paymentDraft,
              name: v
            })
          )}

          {field(
            "اسم صاحب الحساب",
            paymentDraft.accountName,
            (v) => setPaymentDraft({
              ...paymentDraft,
              accountName: v
            })
          )}

          {field(
            "رقم التحويل أو الحساب",
            paymentDraft.accountNumber,
            (v) => setPaymentDraft({
              ...paymentDraft,
              accountNumber: v
            })
          )}

          {field(
            "تعليمات الدفع",
            paymentDraft.instructions,
            (v) => setPaymentDraft({
              ...paymentDraft,
              instructions: v
            })
          )}

          {toggle(
            "الوسيلة متاحة",
            paymentDraft.enabled,
            (v) => setPaymentDraft({
              ...paymentDraft,
              enabled: v
            })
          )}

          <button style={buttonStyle}>
            إضافة وسيلة الدفع
          </button>
        </form>

        <form onSubmit={handleSavePayments}>
          <h3>وسائل الدفع الحالية</h3>

          {paymentMethods.map((item) => (
            <article
              style={cardStyle}
              key={item.id}
            >
              {field(
                "اسم الوسيلة",
                item.name,
                (v) => setPaymentMethods((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, name: v }
                      : p
                  )
                )
              )}

              {field(
                "اسم صاحب الحساب",
                item.accountName,
                (v) => setPaymentMethods((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, accountName: v }
                      : p
                  )
                )
              )}

              {field(
                "رقم الحساب",
                item.accountNumber,
                (v) => setPaymentMethods((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, accountNumber: v }
                      : p
                  )
                )
              )}

              {field(
                "التعليمات",
                item.instructions,
                (v) => setPaymentMethods((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, instructions: v }
                      : p
                  )
                )
              )}

              {toggle(
                "متاحة للعملاء",
                item.enabled,
                (v) => setPaymentMethods((old) =>
                  old.map((p) =>
                    p.id === item.id
                      ? { ...p, enabled: v }
                      : p
                  )
                )
              )}

              <button
                type="button"
                style={{
                  ...buttonStyle,
                  borderColor: "#8b3d50"
                }}
                onClick={() =>
                  removeItem(
                    setPaymentMethods,
                    item.id,
                    "وسيلة الدفع"
                  )
                }
              >
                حذف الوسيلة
              </button>
            </article>
          ))}

          <button
            style={buttonStyle}
            disabled={busy}
          >
            حفظ طرق الدفع
          </button>
        </form>
      </>
    );
  }

  function renderTools() {
    return (
      <>
        <form
          style={cardStyle}
          onSubmit={addTool}
        >
          <h3>إضافة أداة جديدة إلى القائمة</h3>

          {field(
            "معرف الأداة بالإنجليزية",
            toolDraft.id,
            (v) => setToolDraft({
              ...toolDraft,
              id: v
            })
          )}

          {field(
            "اسم الأداة",
            toolDraft.name,
            (v) => setToolDraft({
              ...toolDraft,
              name: v
            })
          )}

          {field(
            "القسم",
            toolDraft.category,
            (v) => setToolDraft({
              ...toolDraft,
              category: v
            })
          )}

          {field(
            "الوصف",
            toolDraft.description,
            (v) => setToolDraft({
              ...toolDraft,
              description: v
            })
          )}

          {field(
            "السعر بالجنيه",
            toolDraft.price,
            (v) => setToolDraft({
              ...toolDraft,
              price: v
            }),
            "number"
          )}

          {field(
            "تكلفة الاستخدام بالنقاط",
            toolDraft.pointsCost,
            (v) => setToolDraft({
              ...toolDraft,
              pointsCost: v
            }),
            "number"
          )}

          {field(
            "الحد اليومي (0 يعني بلا حد مضبوط هنا)",
            toolDraft.dailyLimit,
            (v) => setToolDraft({
              ...toolDraft,
              dailyLimit: v
            }),
            "number"
          )}

          {toggle(
            "الأداة مجانية",
            toolDraft.isFree,
            (v) => setToolDraft({
              ...toolDraft,
              isFree: v
            })
          )}

          {toggle(
            "الأداة مفعّلة",
            toolDraft.enabled,
            (v) => setToolDraft({
              ...toolDraft,
              enabled: v
            })
          )}

          <button style={buttonStyle}>
            إضافة الأداة
          </button>
        </form>

        <form onSubmit={handleSaveTools}>
          <h3>قائمة الأدوات</h3>

          {tools.map((item) => (
            <article
              style={cardStyle}
              key={item.id}
            >
              <strong>{item.name}</strong>

              {field(
                "اسم الأداة",
                item.name,
                (v) => setTools((old) =>
                  old.map((t) =>
                    t.id === item.id
                      ? { ...t, name: v }
                      : t
                  )
                )
              )}

              {field(
                "القسم",
                item.category,
                (v) => setTools((old) =>
                  old.map((t) =>
                    t.id === item.id
                      ? { ...t, category: v }
                      : t
                  )
                )
              )}

              {field(
                "الوصف",
                item.description,
                (v) => setTools((old) =>
                  old.map((t) =>
                    t.id === item.id
                      ? { ...t, description: v }
                      : t
                  )
                )
              )}

              {field(
                "السعر",
                item.price,
                (v) => setTools((old) =>
                  old.map((t) =>
                    t.id === item.id
                      ? { ...t, price: Number(v) }
                      : t
                  )
                ),
                "number"
              )}

              {field(
                "تكلفة النقاط",
                item.pointsCost,
                (v) => setTools((old) =>
                  old.map((t) =>
                    t.id === item.id
                      ? { ...t, pointsCost: Number(v) }
                      : t
                  )
                ),
                "number"
              )}

              {field(
                "الحد اليومي",
                item.dailyLimit,
                (v) => setTools((old) =>
                  old.map((t) =>
                    t.id === item.id
                      ? { ...t, dailyLimit: Number(v) }
                      : t
                  )
                ),
                "number"
              )}

              {toggle(
                "مجانية",
                item.isFree,
                (v) => setTools((old) =>
                  old.map((t) =>
                    t.id === item.id
                      ? { ...t, isFree: v }
                      : t
                  )
                )
              )}

              {toggle(
                "مفعّلة",
                item.enabled,
                (v) => setTools((old) =>
                  old.map((t) =>
                    t.id === item.id
                      ? { ...t, enabled: v }
                      : t
                  )
                )
              )}

              <button
                type="button"
                style={{
                  ...buttonStyle,
                  borderColor: "#8b3d50"
                }}
                onClick={() =>
                  removeItem(setTools, item.id, "الأداة")
                }
              >
                حذف الأداة
              </button>
            </article>
          ))}

          <button
            style={buttonStyle}
            disabled={busy}
          >
            حفظ إعدادات الأدوات
          </button>
        </form>

        <p style={{ color: "#ffcc8a", lineHeight: 1.8 }}>
          ملاحظة: إدارة الأدوات هنا تتحكم في ظهورها
          وتصنيفها وأسعارها وإعداداتها. تنفيذ الأدوات
          وخصم النقاط تلقائيًا يحتاج ربط كل أداة بخدمة
          تنفيذ فعلية، وليس مجرد إضافتها للقائمة.
        </p>
      </>
    );
  }

  function renderBranding() {
    return (
      <form
        style={cardStyle}
        onSubmit={handleSaveBranding}
      >
        <h3>الهوية البصرية</h3>

        {field(
          "اسم الموقع",
          branding.siteName,
          (v) => setBranding({
            ...branding,
            siteName: v
          })
        )}

        {field(
          "الشعار النصي",
          branding.tagline,
          (v) => setBranding({
            ...branding,
            tagline: v
          })
        )}

        {field(
          "رابط صورة الشعار HTTPS",
          branding.logoUrl,
          (v) => setBranding({
            ...branding,
            logoUrl: v
          })
        )}

        {field(
          "اللون الأساسي HEX",
          branding.primaryColor,
          (v) => setBranding({
            ...branding,
            primaryColor: v
          })
        )}

        {field(
          "اللون الثانوي HEX",
          branding.secondaryColor,
          (v) => setBranding({
            ...branding,
            secondaryColor: v
          })
        )}

        <button
          style={buttonStyle}
          disabled={busy}
        >
          حفظ الهوية البصرية
        </button>
      </form>
    );
  }

  function renderSettings() {
    return (
      <form
        style={cardStyle}
        onSubmit={handleSaveSettings}
      >
        <h3>إعدادات المنصة العامة</h3>

        {field(
          "اسم الموقع",
          settings.siteName,
          (v) => setSettings({
            ...settings,
            siteName: v
          })
        )}

        {toggle(
          "وضع الصيانة",
          settings.maintenanceMode,
          (v) => setSettings({
            ...settings,
            maintenanceMode: v
          })
        )}

        {toggle(
          "تشغيل المساعد الذكي",
          settings.aiEnabled,
          (v) => setSettings({
            ...settings,
            aiEnabled: v
          })
        )}

        <label style={{ display: "block" }}>
          رسالة الصيانة

          <textarea
            style={{
              ...inputStyle,
              minHeight: 90
            }}
            value={settings.maintenanceMessage || ""}
            onChange={(event) =>
              setSettings({
                ...settings,
                maintenanceMessage: event.target.value
              })
            }
          />
        </label>

        <h3>الإعلان العام</h3>

        {toggle(
          "عرض الإعلان",
          settings.announcement?.enabled,
          (v) => setSettings({
            ...settings,
            announcement: {
              ...settings.announcement,
              enabled: v
            }
          })
        )}

        {field(
          "عنوان الإعلان",
          settings.announcement?.title,
          (v) => setSettings({
            ...settings,
            announcement: {
              ...settings.announcement,
              title: v
            }
          })
        )}

        <label style={{ display: "block" }}>
          نص الإعلان

          <textarea
            style={{
              ...inputStyle,
              minHeight: 90
            }}
            value={settings.announcement?.message || ""}
            onChange={(event) =>
              setSettings({
                ...settings,
                announcement: {
                  ...settings.announcement,
                  message: event.target.value
                }
              })
            }
          />
        </label>

        <button
          style={buttonStyle}
          disabled={busy}
        >
          حفظ الإعدادات
        </button>
      </form>
    );
  }

  function renderAudit() {
    return (
      <>
        <h3>آخر العمليات المسجلة</h3>

        {auditLogs.map((log) => (
          <article
            style={cardStyle}
            key={log.id}
          >
            <strong>{log.action}</strong>

            <p>المعرف: {log.targetId || "—"}</p>
            <p>التفاصيل: {log.details || "—"}</p>

            <p style={{ color: "#8995b0", fontSize: 12 }}>
              {formatDate(log.createdAt)}
            </p>
          </article>
        ))}

        {!auditLogs.length && (
          <p>لا توجد عمليات مسجلة حتى الآن.</p>
        )}
      </>
    );
  }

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
            {error ||
              "ليس لديك صلاحية الوصول إلى لوحة التحكم."}
          </p>
        </div>
      </main>
    );
  }

  const pendingOrders = orders.filter(
    (item) => item.status === "pending"
  ).length;

  const pendingSubscriptions = requests.filter(
    (item) => item.status === "pending"
  ).length;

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
      <div
        style={{
          maxWidth: 950,
          margin: "auto"
        }}
      >
        <header
          style={{
            ...cardStyle,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                letterSpacing: 3
              }}
            >
              NEXORA
            </h1>

            <p style={{
              color: "#00d4ff",
              fontSize: 11
            }}>
              OWNER CONTROL CENTER
            </p>
          </div>

          <button
            style={buttonStyle}
            disabled={loading || busy}
            onClick={loadDashboard}
          >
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
                ...buttonStyle,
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
          <div style={{
            ...cardStyle,
            color: "#ff8585"
          }}>
            {error}
          </div>
        )}

        {notice && (
          <div style={{
            ...cardStyle,
            color: "#6de6c1"
          }}>
            {notice}
          </div>
        )}

        {busy && (
          <div style={{
            color: "#00d4ff",
            marginBottom: 12
          }}>
            جاري تنفيذ العملية...
          </div>
        )}

        {loading ? (
          <div style={cardStyle}>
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
                    gridTemplateColumns:
                      "repeat(auto-fit,minmax(135px,1fr))",
                    gap: 10
                  }}
                >
                  {[
                    ["المستخدمون", users.length],
                    ["طلبات النقاط المعلقة", pendingOrders],
                    [
                      "طلبات الاشتراك المعلقة",
                      pendingSubscriptions
                    ],
                    ["أكواد التفعيل", codes.length],
                    ["باقات النقاط", packages.length],
                    ["الأدوات", tools.length]
                  ].map(([label, value]) => (
                    <div
                      style={cardStyle}
                      key={label}
                    >
                      <p style={{
                        color: "#a5b2ce",
                        fontSize: 12
                      }}>
                        {label}
                      </p>

                      <strong style={{
                        fontSize: 28,
                        color: "#00d4ff"
                      }}>
                        {value}
                      </strong>
                    </div>
                  ))}
                </div>

                <p style={{
                  color: "#9da9c3",
                  lineHeight: 1.8
                }}>
                  مركز إدارة NEXORA. اختر القسم المطلوب
                  من القائمة للتحكم في المستخدمين والطلبات
                  والباقات والأدوات والإعدادات.
                </p>
              </>
            )}

            {section === "users" && renderUsers()}
            {section === "points" && renderOrders()}
            {section === "packages" && renderPackages()}
            {section === "subscriptions" && renderSubscriptions()}
            {section === "plans" && renderPlans()}
            {section === "codes" && renderCodes()}
            {section === "payments" && renderPayments()}
            {section === "tools" && renderTools()}
            {section === "branding" && renderBranding()}
            {section === "settings" && renderSettings()}
            {section === "audit" && renderAudit()}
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
