
import {
  adminAuth,
  adminDb,
  verifyUser
} from "./firebaseAdmin.js";

export async function checkPlatformAccess(
  req,
  res,
  options = {}
) {
  try {
    const user = await verifyUser(req);

    const ownerUid = process.env.NEXORA_OWNER_UID;
    const isOwner = Boolean(
      ownerUid && user.uid === ownerUid
    );

    const settingsSnapshot = await adminDb
      .collection("settings")
      .doc("platform")
      .get();

    const settings = settingsSnapshot.exists
      ? settingsSnapshot.data()
      : {};

    if (
      settings.maintenanceMode === true &&
      !isOwner
    ) {
      res.status(503).json({
        error: "SITE_MAINTENANCE",
        message:
          settings.maintenanceMessage ||
          "NEXORA is under maintenance."
      });

      return false;
    }

    if (
      options.requireAI === true &&
      settings.aiEnabled === false
    ) {
      res.status(503).json({
        error: "AI_DISABLED",
        message: "AI services are temporarily disabled."
      });

      return false;
    }

    if (!isOwner) {
      const userSnapshot = await adminDb
        .collection("users")
        .doc(user.uid)
        .get();

      if (
        userSnapshot.exists &&
        userSnapshot.data().status === "suspended"
      ) {
        res.status(403).json({
          error: "ACCOUNT_SUSPENDED",
          message: "Your account has been suspended."
        });

        return false;
      }
    }

    return true;

  } catch (error) {
    res.status(
      error.message === "UNAUTHORIZED" ? 401 : 500
    ).json({
      error: "Unable to verify platform access"
    });

    return false;
  }
}
