import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    pdf: { type: String }, // Store file path (optional if using System CV)
    cvId: { type: mongoose.Schema.Types.ObjectId, ref: "CV" }, // Reference to System CV
    matchScore: { type: Number, default: 0 }, // AI/Algorithm Match Score
    isApplied: { type: Boolean, default: false },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, // Added recruiter reference
  },
  { timestamps: true }
);

// Add compound index for better query performance
applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });
applicationSchema.index({ recruiterId: 1 }); // Index for recruiter filtering

const Application = mongoose.model("Application", applicationSchema);
export default Application;
