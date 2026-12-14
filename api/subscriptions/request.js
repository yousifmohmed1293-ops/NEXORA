
import {
  adminAuth,
  adminDb
} from "../_lib/firebaseAdmin.js";

import {
  checkPlatformAccess
} from "../_lib/access.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const allowed = await checkPlatformAccess(req, res);

  if (!allowed) return;

  try {
    const authorization = req.headers.authorization || "";
    const token = authorization.slice(7);
    const user = await adminAuth.verifyIdToken(token);

    const {
      planId,
      paymentReference
    } = req.body || {};

    if (
      typeof planId !== "string" ||
      !/^[a-z0-9_-]{2,50}$/.test(planId) ||
      typeof paymentReference !== "string" ||
      paymentReference.trim().length < 3 ||
      paymentReference.trim().length > 150
    ) {
      return res.status(400).json({
        error: "Invalid subscription request"
      });
    }

    const planSnapshot = await adminDb
      .collection("settings")
      .doc("subscriptionPlans")
      .get();

    const plans = planSnapshot.exists
      ? planSnapshot.data().items || []
      : [];

    const plan = plans.find(
      (item) =>
        item.id === planId &&
        item.enabled === true
    );

    if (!plan) {
      return res.status(404).json({
        error: "Subscription plan not found"
      });
    }

    const requestRef = adminDb
      .collection("subscriptionRequests")
      .doc();

    await requestRef.create({
      uid: user.uid,
      email: user.email || "",
      planId: plan.id,
      planName: plan.name,
      price: plan.price,
      durationDays: plan.durationDays,
      points: plan.points,
      paymentReference: paymentReference.trim(),
      status: "pending",
      createdAt: new Date()
    });

    return res.status(201).json({
      success: true,
      requestId: requestRef.id,
      status: "pending",
      message: "Subscription request submitted"
    });

  } catch (error) {
    console.error("Subscription request error:", error);

    return res.status(500).json({
      error: "Unable to submit subscription request"
    });
  }
}
