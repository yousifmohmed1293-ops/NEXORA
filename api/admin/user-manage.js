
import {
  adminDb,
  verifyOwner
} from "../_lib/firebaseAdmin.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "PATCH") {
    res.setHeader("Allow", "PATCH");
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    await verifyOwner(req);

    const { uid, action } = req.body || {};

    if (
      typeof uid !== "string" ||
      uid.length < 10 ||
      uid.length > 128
    ) {
      return res.status(400).json({
        error: "Invalid user ID"
      });
    }

    if (!["suspend", "activate"].includes(action)) {
      return res.status(400).json({
        error: "Invalid action"
      });
    }

    const userRef = adminDb
      .collection("users")
      .doc(uid);

    const result = await adminDb.runTransaction(
      async (transaction) => {
        const snapshot = await transaction.get(userRef);

        if (!snapshot.exists) {
          throw new Error("USER_NOT_FOUND");
        }

        const status =
          action === "suspend" ? "suspended" : "active";

        transaction.update(userRef, {
          status,
          updatedAt: new Date(),
          ...(action === "suspend"
            ? { suspendedAt: new Date() }
            : { suspendedAt: null })
        });

        return status;
      }
    );

    return res.status(200).json({
      success: true,
      uid,
      status: result
    });

  } catch (error) {
    const status =
      error.message === "UNAUTHORIZED" ? 401 :
      error.message === "FORBIDDEN" ? 403 :
      error.message === "USER_NOT_FOUND" ? 404 : 500;

    return res.status(status).json({
      error:
        error.message === "USER_NOT_FOUND"
          ? "User not found"
          : "Unable to update user"
    });
  }
}
