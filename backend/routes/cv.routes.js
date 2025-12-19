import express from "express";
import cvController from "../controllers/cv.controller.js";
const router = express.Router();

router.post("/cv", cvController.saveCV);

export default router;
