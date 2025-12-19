import mongoose from "mongoose";
const cvSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    format: {
      type: String,
      enum: ["modern", "classic", "creative"],
      default: "modern",
    },
    cvName: {
      type: String,
      default: "My CV",
    },
    personalInfo: {
      name: { type: String, required: true },
      title: String,
      email: { type: String, required: true },
      phone: String,
      location: String,
      linkedin: String,
      github: String,
      summary: String,
    },
    experience: [
      {
        company: String,
        position: String,
        duration: String,
        description: String,
      },
    ],
    education: [
      {
        institution: String,
        degree: String,
        year: String,
        details: String,
      },
    ],
    skills: [String],
    certifications: [String],
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const CV = mongoose.model("CV", cvSchema);
export default CV;
