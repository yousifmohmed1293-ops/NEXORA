
import { adminDb } from "./_lib/firebaseAdmin.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const snapshot = await adminDb
      .collection("settings")
      .doc("platform")
      .get();

    const settings = snapshot.exists
      ? snapshot.data()
      : {};

    const announcement = settings.announcement || {};

    const expiration = announcement.expiresAt?.toDate
      ? announcement.expiresAt.toDate()
      : announcement.expiresAt
        ? new Date(announcement.expiresAt)
        : null;

    const announcementActive =
      announcement.enabled === true &&
      (!expiration || expiration.getTime() > Date.now());

    return res.status(200).json({
      success: true,
      siteName: settings.siteName || "NEXORA",
      maintenanceMode: settings.maintenanceMode === true,
      maintenanceMessage:
        settings.maintenanceMessage ||
        "NEXORA is temporarily under maintenance.",
      aiEnabled: settings.aiEnabled !== false,
      logoUrl: settings.logoUrl || "",
      announcement: {
        enabled: announcementActive,
        title: announcementActive ? announcement.title || "" : "",
        message: announcementActive ? announcement.message || "" : ""
      }
    });

  } catch (error) {
    console.error("Public status error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to load platform status"
    });
  }
}
