import express from "express";
import {
  createApplication,
  getApplicationsByUserId,
  getAllApplications,
  deleteApplication,
  getApplicationsByRecruiterId,
  filterUserAndApplications, // Add this import
} from "../controllers/jobapplication.controller.js";
import uploadPDF from "../utils/uploadPDF.js";

const router = express.Router();

// Submit application
router.post("/", uploadPDF.single("pdf"), createApplication);

// Get application by User ID
router.get("/user/:userId", getApplicationsByUserId);

// Get applications by Recruiter ID
router.get("/recruiter/:recruiterId", getApplicationsByRecruiterId);

// Get all applications (with optional filters)
router.get("/", getAllApplications);

// Delete application
router.delete("/:id", deleteApplication);

// filter applications by jobId and recruiterId
router.get("/filter-by", filterUserAndApplications);

// filter application by JobType
// router.get("/filter-by-jobtype", filterApplicationsByJobType);

export default router;
