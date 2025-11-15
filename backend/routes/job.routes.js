// routes/job.routes.js
import express from "express";
import {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  updateJobStatus,
  filterApplicationsByJobType,
} from "../controllers/job.controller.js";
import upload from "../utils/multer.js";

const router = express.Router();

// Create a new job (with file upload)
router.post("/", upload.single("companyLogo"), createJob);

// Get all jobs
router.get("/", getAllJobs);

// Get single job
router.get("/:id", getJobById);

// Update a job (with optional file upload)
router.put("/:id", upload.single("companyLogo"), updateJob);

// Delete a job
router.delete("/:id", deleteJob);

// Update job status
router.patch("/:id/status", updateJobStatus);

router.get("/filter-by-jobtype", filterApplicationsByJobType);

export default router;
