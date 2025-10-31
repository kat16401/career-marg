import mongoose from "mongoose";

const recruiterApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    message: {
      type: String,
      required: false,
    },
  },
  { timestamps: true }
);

const RecruiterApplication = mongoose.model(
  "RecruiterApplication",
  recruiterApplicationSchema
);
export default RecruiterApplication;
