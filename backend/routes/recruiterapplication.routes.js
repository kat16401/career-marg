import express from "express";
import {
  applyAsRecruiter,
  checkApplicationStatus,
  getPendingApplications,
  updateApplicationStatus,
} from "../controllers/recruiterapplication.controller.js";

const router = express.Router();

// Jobseeker routes
router.post("/", applyAsRecruiter);
router.get("/status/:userId", checkApplicationStatus);

// Admin routes
router.get("/pending", getPendingApplications);
router.put("/:id/status", updateApplicationStatus);

export default router;
