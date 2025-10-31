import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["jobseeker", "recruiter", "admin"],
      required: true,
      default: "jobseeker",
    },
    profilePicture: {
      type: String,
      default: "",
    },
    openToWork: {
      type: Boolean,
      default: true,
    },
    interests: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Category",
      default: [],
      validate: {
        validator: function (v) {
          // For jobseekers, at least one category is required
          if (this.role === "jobseeker") {
            return v.length > 0;
          }
          return true;
        },
        unique: true,
        message: "Jobseekers must select at least one category of interest",
      },
    },
    skills: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      default: "",
      maxlength: 500,
    },
    location: {
      type: String,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.password;
        return ret;
      },
    },
  }
);

// Password hashing middleware
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Password comparison method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);
