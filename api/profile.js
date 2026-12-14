
import { adminAuth, adminDb } from "./_lib/firebaseAdmin.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");

    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized"
      });
    }

    const token = authorization.slice(7);
    const decoded = await adminAuth.verifyIdToken(token);

    const userRef = adminDb
      .collection("users")
      .doc(decoded.uid);

    if (req.method === "POST") {
      await adminDb.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(userRef);

        if (!snapshot.exists) {
          transaction.create(userRef, {
            uid: decoded.uid,
            email: decoded.email || "",
            points: 0,
            status: "active",
            createdAt: new Date()
          });
        }
      });
    }

    const snapshot = await userRef.get();

    if (!snapshot.exists) {
      return res.status(404).json({
        success: false,
        error: "Profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      profile: snapshot.data()
    });

  } catch (error) {
    console.error("Profile API error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to load or create user profile"
    });
  }
}
