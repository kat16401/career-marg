import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    pdf: { type: String }, 
    cvId: { type: mongoose.Schema.Types.ObjectId, ref: "CV" }, 
    matchScore: { type: Number, default: 0 }, 
    isApplied: { type: Boolean, default: false },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, 
  },
  { timestamps: true }
);
 
applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });
applicationSchema.index({ recruiterId: 1 }); 

const Application = mongoose.model("Application", applicationSchema);
export default Application;
