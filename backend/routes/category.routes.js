import express from "express";
import {
  addNewCategory,
  getAllCategory,
  deleteCategory,
  updateCategory,
} from "../controllers/category.controller.js";

const router = express.Router();

router.get("/get", getAllCategory);
router.post("/add", addNewCategory);
router.delete("/delete/:id", deleteCategory);
router.put("/update/:id", updateCategory);

export default router;
