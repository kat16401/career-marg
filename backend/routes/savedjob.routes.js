import express from "express";
import {
  saveJob,
  unsaveJob,
  getSavedJobs,
  checkJobSaved,
} from "../controllers/savedjob.controller.js";

const router = express.Router();

router.post("/", saveJob);
router.delete("/", unsaveJob);
router.get("/user/:userId", getSavedJobs);
router.get("/check/:userId/:jobId", checkJobSaved);

export default router;
