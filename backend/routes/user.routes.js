import { Router } from "express";
import {
  deleteUserById,
  getAllUsers,
  getUserById,
  updateUserById,
  getUserCountByRoles,
  getUsersByCategory,
} from "../controllers/user.controller.js";
import upload from "../utils/multer.js";

const userRoute = Router();

userRoute.get("/count", getUserCountByRoles);
userRoute.get("/", getAllUsers);
userRoute.get("/:id", getUserById);
userRoute.put("/:id", upload.single("profilePicture"), updateUserById);
userRoute.delete("/:id", deleteUserById);
userRoute.get("/category/:categoryId", getUsersByCategory);

export default userRoute;
