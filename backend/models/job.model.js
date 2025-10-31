// models/job.model.js
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    companyAddress: { type: String, required: true },
    workType: {
      type: String,
      enum: ["On-site", "Remote"],
      required: true,
    },
    jobType: {
      type: String,
      enum: ["Full-time", "Part-time"],
      required: true,
    },
    aboutJob: { type: String, required: true },
    aboutCompany: { type: String, required: true },
    requirements: { type: String, required: true },
    responsibilities: { type: String, required: true },
    whyWorkWithUs: { type: String },
    benefits: { type: String },
    companyLogo: { type: String },
    positions: { type: Number, required: true, default: 1 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    status: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Open",
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const Job = mongoose.model("Job", jobSchema);
export default Job;
