import express from "express";
import cvController from "../controllers/cv.controller.js";
const router = express.Router();

router.post("/cv", cvController.saveCV);
router.get("/cv/:userId", cvController.getCV);
router.get("/all/:userId", cvController.getAllCVs);

export default router;
