import { Router } from "express";
import {
  getNotificationsForUser,
  markAsRead,
  deleteNotification,
} from "../controllers/notification.controller.js";

const router = Router();

router.get("/user/:userId", getNotificationsForUser);
router.patch("/:notificationId/read", markAsRead);
router.delete("/:notificationId", deleteNotification);

export default router;
