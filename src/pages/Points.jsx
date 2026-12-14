
import React, { useEffect, useState } from "react";

import {
  getPointsBalance,
  getPointsHistory,
  getPointsPackages,
  getPaymentMethods,
  requestPointsPurchase,
  redeemPointsCode
} from "../services/pointsService.js";

export default function Points() {
  const [balance, setBalance] = useState(0);
  const [packages, setPackages] = useState([]);
  const [history, setHistory] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);

  const [selectedPackage, setSelectedPackage] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [activationCode, setActivationCode] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [
        balanceData,
        packageData,
        historyData,
        paymentData
      ] = await Promise.all([
        getPointsBalance(),
        getPointsPackages(),
        getPointsHistory(),
        getPaymentMethods()
      ]);

      setBalance(
        balanceData.points ??
        balanceData.balance ??
        0
      );

      setPackages(
        Array.isArray(packageData.packages)
          ? packageData.packages
          : []
      );

      setHistory(
        Array.isArray(historyData.history)
          ? historyData.history
          : Array.isArray(historyData.transactions)
            ? historyData.transactions
            : []
      );

      setPaymentMethods(
        Array.isArray(paymentData.methods)
          ? paymentData.methods
          : []
      );
    } catch (err) {
      setError(err.message || "تعذر تحميل بيانات النقاط.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handlePurchase(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!selectedPackage || !paymentReference.trim()) {
      setError("اختر باقة واكتب بيانات الدفع.");
      return;
    }

    setBusy(true);

    try {
      await requestPointsPurchase(
        selectedPackage,
        paymentReference
      );

      setMessage(
        "تم إرسال طلب الشراء. انتظر مراجعة المالك وتأكيد الدفع."
      );

      setPaymentReference("");
      await loadData();
    } catch (err) {
      setError(err.message || "تعذر إرسال الطلب.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRedeem(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!activationCode.trim()) {
      setError("اكتب كود التفعيل.");
      return;
    }

    setBusy(true);

    try {
      await redeemPointsCode(activationCode);

      setMessage("تم تفعيل الكود بنجاح وإضافة النقاط.");
      setActivationCode("");
      await loadData();
    } catch (err) {
      setError(err.message || "تعذر تفعيل الكود.");
    } finally {
      setBusy(false);
    }
  }

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#080914",
      color: "#f5f5ff",
      padding: "28px 16px",
      fontFamily: "Arial, sans-serif"
    },
    container: {
      maxWidth: "850px",
      margin: "0 auto"
    },
    card: {
      background: "#111426",
      border: "1px solid #292b48",
      borderRadius: "18px",
      padding: "20px",
      marginBottom: "18px"
    },
    heading: {
      color: "#ffffff",
      marginTop: 0
    },
    input: {
      width: "100%",
      boxSizing: "border-box",
      padding: "14px",
      marginTop: "9px",
      marginBottom: "14px",
      borderRadius: "10px",
      border: "1px solid #343650",
      background: "#090d1b",
      color: "#ffffff",
      fontSize: "15px"
    },
    button: {
      width: "100%",
      padding: "14px",
      border: 0,
      borderRadius: "10px",
      background: "linear-gradient(90deg,#8b3dff,#00c9ed)",
      color: "#ffffff",
      fontWeight: "bold",
      fontSize: "15px",
      cursor: "pointer"
    },
    muted: {
      color: "#a5a8c2",
      fontSize: "14px",
      lineHeight: 1.8
    }
  };

  if (loading) {
    return (
      <main style={styles.page}>
        <div style={styles.container}>
          <h2>NEXORA</h2>
          <p>جاري تحميل رصيدك...</p>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.heading}>محفظة النقاط</h1>

        <p style={styles.muted}>
          تابع رصيدك واطلب نقاطًا جديدة واستخدم أكواد التفعيل.
        </p>

        {error && (
          <div style={{ ...styles.card, color: "#ff8585" }}>
            {error}
          </div>
        )}

        {message && (
          <div style={{ ...styles.card, color: "#69e6c0" }}>
            {message}
          </div>
        )}

        <section style={{
          ...styles.card,
          background: "linear-gradient(120deg,#28165a,#102e49)"
        }}>
          <p style={styles.muted}>رصيدك الحالي</p>

          <h2 style={{
            fontSize: "42px",
            color: "#48dcff",
            margin: "8px 0"
          }}>
            {Number(balance).toLocaleString("en-US")}
          </h2>

          <span style={styles.muted}>نقطة</span>
        </section>

        <section style={styles.card}>
          <h2 style={styles.heading}>شراء النقاط</h2>

          {packages.length === 0 ? (
            <p style={styles.muted}>
              لا توجد باقات متاحة حاليًا.
            </p>
          ) : (
            <>
              <h3 style={{ color: "#00d4ff" }}>
                1. اختر باقة النقاط
              </h3>

              <form onSubmit={handlePurchase}>
                <label>الباقة المطلوبة</label>

                <select
                  value={selectedPackage}
                  onChange={(event) =>
                    setSelectedPackage(event.target.value)
                  }
                  style={styles.input}
                >
                  <option value="">اختر باقة النقاط</option>

                  {packages.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} - {item.points} نقطة - {item.price} جنيه
                    </option>
                  ))}
                </select>

                <h3 style={{ color: "#00d4ff" }}>
                  2. بيانات التحويل
                </h3>

                {paymentMethods.length === 0 ? (
                  <p style={styles.muted}>
                    لا توجد وسائل دفع متاحة حاليًا.
                    يرجى التواصل مع الدعم لمعرفة طريقة الدفع.
                  </p>
                ) : (
                  paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      style={{
                        ...styles.card,
                        background: "#0b1020",
                        borderColor: "#45416e",
                        marginBottom: 12
                      }}
                    >
                      <h3 style={{ color: "#48dcff" }}>
                        {method.name}
                      </h3>

                      {method.accountName && (
                        <p style={styles.muted}>
                          اسم صاحب الحساب: {method.accountName}
                        </p>
                      )}

                      {method.accountNumber && (
                        <div>
                          <p style={styles.muted}>
                            رقم التحويل:
                          </p>

                          <strong
                            dir="ltr"
                            style={{
                              display: "block",
                              fontSize: 19,
                              color: "#ffffff",
                              letterSpacing: 1,
                              overflowWrap: "anywhere"
                            }}
                          >
                            {method.accountNumber}
                          </strong>
                        </div>
                      )}

                      {method.instructions && (
                        <p style={styles.muted}>
                          التعليمات: {method.instructions}
                        </p>
                      )}
                    </div>
                  ))
                )}

                <h3 style={{ color: "#00d4ff" }}>
                  3. إثبات التحويل
                </h3>

                <label>
                  رقم العملية أو بيانات التحويل
                </label>

                <input
                  value={paymentReference}
                  onChange={(event) =>
                    setPaymentReference(event.target.value)
                  }
                  placeholder="اكتب رقم العملية أو بيانات التحويل"
                  style={styles.input}
                />

                <button
                  type="submit"
                  disabled={busy || paymentMethods.length === 0}
                  style={{
                    ...styles.button,
                    opacity:
                      busy || paymentMethods.length === 0
                        ? 0.6
                        : 1
                  }}
                >
                  {busy
                    ? "جاري الإرسال..."
                    : "إرسال طلب الشراء"}
                </button>

                <p style={styles.muted}>
                  لن تُضاف النقاط إلا بعد مراجعة المالك وتأكيد الدفع يدويًا.
                </p>
              </form>
            </>
          )}
        </section>

        <section style={styles.card}>
          <h2 style={styles.heading}>تفعيل كود</h2>

          <form onSubmit={handleRedeem}>
            <input
              value={activationCode}
              onChange={(event) =>
                setActivationCode(event.target.value)
              }
              placeholder="أدخل كود التفعيل"
              style={styles.input}
            />

            <button
              type="submit"
              disabled={busy}
              style={styles.button}
            >
              {busy ? "جاري التفعيل..." : "تفعيل الكود"}
            </button>
          </form>
        </section>

        <section style={styles.card}>
          <h2 style={styles.heading}>سجل النقاط</h2>

          {history.length === 0 ? (
            <p style={styles.muted}>
              لا توجد عمليات مسجلة حتى الآن.
            </p>
          ) : (
            history.map((item, index) => (
              <div
                key={item.id || index}
                style={{
                  padding: "13px 0",
                  borderBottom: "1px solid #292b48"
                }}
              >
                <strong>
                  {item.reason || item.type || "عملية نقاط"}
                </strong>

                <p style={styles.muted}>
                  {item.amount ?? item.points ?? 0} نقطة
                </p>
              </div>
            ))
          )}
        </section>

        <button
          onClick={loadData}
          style={styles.button}
          disabled={busy}
        >
          تحديث البيانات
        </button>
      </div>
    </main>
  );
}
