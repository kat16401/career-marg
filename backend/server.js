import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import jobRoutes from "./routes/job.routes.js";
import userRoutes from "./routes/user.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import jobApplicationRoutes from "./routes/jobapplication.routes.js";
import savedJobRoutes from "./routes/savedjob.routes.js";
import recruiterApplicationRoutes from "./routes/recruiterapplication.routes.js";
import cvBuilder from "./routes/cv.routes.js";
import path from "path";

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: ["http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
);

app.use("/uploads", express.static(path.join(path.resolve(), "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/job-application", jobApplicationRoutes);
app.use("/api/saved-jobs", savedJobRoutes);
app.use("/api/recruiter-applications", recruiterApplicationRoutes);
app.use("/api/user", cvBuilder);

const PORT = process.env.PORT || 9000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
