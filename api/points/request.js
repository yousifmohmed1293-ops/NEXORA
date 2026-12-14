
import { adminAuth, adminDb } from "../_lib/firebaseAdmin.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Unauthorized"
      });
    }

    const token = authorization.slice(7);
    const user = await adminAuth.verifyIdToken(token);

    const { packageId, paymentReference } = req.body || {};

    if (
      typeof packageId !== "string" ||
      packageId.length < 1 ||
      packageId.length > 100
    ) {
      return res.status(400).json({
        error: "Invalid package"
      });
    }

    if (
      typeof paymentReference !== "string" ||
      paymentReference.trim().length < 3 ||
      paymentReference.trim().length > 200
    ) {
      return res.status(400).json({
        error: "Payment reference is required"
      });
    }

    const settingsRef = adminDb
      .collection("settings")
      .doc("pointsPackages");

    const settings = await settingsRef.get();

    if (!settings.exists) {
      return res.status(503).json({
        error: "Points packages are not configured yet"
      });
    }

    const packages = settings.data().packages || [];

    const selectedPackage = packages.find(
      (item) =>
        item.id === packageId &&
        item.enabled === true
    );

    if (!selectedPackage) {
      return res.status(400).json({
        error: "Package is unavailable"
      });
    }

    const points = Number(selectedPackage.points);
    const amount = Number(selectedPackage.price);

    if (
      !Number.isSafeInteger(points) ||
      points <= 0 ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        error: "Invalid package configuration"
      });
    }

    const orderRef = adminDb
      .collection("purchaseRequests")
      .doc();

    await orderRef.set({
      orderId: orderRef.id,
      uid: user.uid,
      email: user.email || "",
      packageId,
      points,
      amount,
      currency: "EGP",
      paymentReference: paymentReference.trim(),
      status: "pending",
      createdAt: new Date()
    });

    return res.status(201).json({
      success: true,
      orderId: orderRef.id,
      status: "pending",
      message: "Purchase request submitted"
    });

  } catch (error) {
    console.error("Points request error:", error);

    return res.status(500).json({
      error: "Unable to submit purchase request"
    });
  }
}
