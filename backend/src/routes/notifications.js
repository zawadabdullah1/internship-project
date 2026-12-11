import { Router } from "express";
import { ApiError } from "../services/leadValidation.js";

const notificationIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function createNotificationsRouter({ poolProvider } = {}) {
  if (typeof poolProvider !== "function") {
    throw new TypeError("A database pool provider is required.");
  }

  const router = Router();

  router.get("/", async (request, response) => {
    const [rows] = await poolProvider().execute(
      `SELECT id, title, message, read_at AS readAt, created_at AS createdAt
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 50`,
      [request.user.id],
    );
    response.json({ data: rows });
  });

  router.patch("/:id/read", async (request, response) => {
    const { id } = request.params;
    if (!notificationIdPattern.test(id)) {
      throw new ApiError(400, "Notification ID is invalid.");
    }

    const pool = poolProvider();
    const [rows] = await pool.execute(
      "SELECT id, read_at AS readAt FROM notifications WHERE id = ? AND user_id = ?",
      [id, request.user.id],
    );
    const notification = rows[0];
    if (!notification) throw new ApiError(404, "Notification not found.");
    if (!notification.readAt) {
      await pool.execute(
        "UPDATE notifications SET read_at = UTC_TIMESTAMP() WHERE id = ? AND user_id = ?",
        [id, request.user.id],
      );
    }
    response.json({
      notification: {
        id,
        readAt: notification.readAt ?? new Date().toISOString(),
      },
    });
  });

  return router;
}
