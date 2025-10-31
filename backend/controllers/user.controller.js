import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import Category from "../models/category.model.js";

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("interests", "name description");
    res.status(200).json(users);
  } catch (error) {
    console.error("Error displaying all users:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("interests", "name description");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error("Error getting user by id:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Handle text fields from form-data
    const {
      name,
      location,
      email,
      password,
      role,
      openToWork,
      skills,
      bio,
      interests,
    } = req.body;

    // Basic info updates
    if (name !== undefined) user.name = name;
    if (location !== undefined) user.location = location;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (openToWork !== undefined) user.openToWork = openToWork;

    // Handle skills (could be stringified JSON from form-data)
    if (skills !== undefined) {
      try {
        user.skills = typeof skills === "string" ? JSON.parse(skills) : skills;
      } catch (err) {
        console.error("Error parsing skills:", err);
        return res.status(400).json({ message: "Invalid skills format" });
      }
    }

    if (bio !== undefined) user.bio = bio;

    // Handle profile picture
    if (req.file) {
      user.profilePicture = `/uploads/${req.file.filename}`;
    }

    // Handle password change
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    // Handle interests
    if (interests !== undefined) {
      let interestsArray;
      try {
        interestsArray =
          typeof interests === "string" ? JSON.parse(interests) : interests;

        // Convert all to strings for comparison
        interestsArray = interestsArray.map((id) => id.toString());

        // Validate categories
        if (user.role === "jobseeker" && interestsArray.length === 0) {
          return res.status(400).json({
            message: "Jobseekers must have at least one category of interest",
          });
        }

        // Verify categories exist
        if (interestsArray.length > 0) {
          const categories = await Category.find({
            _id: { $in: interestsArray },
          });
          const foundIds = categories.map((cat) => cat._id.toString());

          const invalid = interestsArray.filter((id) => !foundIds.includes(id));
          if (invalid.length > 0) {
            return res.status(400).json({
              message: "Invalid categories: " + invalid.join(", "),
            });
          }
        }

        user.interests = interestsArray;
      } catch (err) {
        console.error("Error processing interests:", err);
        return res.status(400).json({ message: "Invalid interests format" });
      }
    }

    // Debug log before saving
    console.log("User before save:", {
      name: user.name,
      bio: user.bio,
      skills: user.skills,
      interests: user.interests,
    });

    await user.save();

    // Populate interests before sending response
    const updatedUser = await User.findById(user._id)
      .select("-password")
      .populate("interests", "name description");

    console.log("Updated user:", updatedUser);
    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({
      message: error.message || "Internal server error",
      error: error.stack,
    });
  }
};

export const deleteUserById = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user by id:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserCountByRoles = async (req, res) => {
  try {
    const recruiterCount = await User.countDocuments({ role: "recruiter" });
    const jobseekerCount = await User.countDocuments({ role: "jobseeker" });
    const adminCount = await User.countDocuments({ role: "admin" });
    res.status(200).json({
      recruiterCount,
      jobseekerCount,
      adminCount,
    });
  } catch (error) {
    console.error("Error getting user roles:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// New controller to get users by category
export const getUsersByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Verify category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const users = await User.find({ interests: categoryId })
      .select("-password")
      .populate("interests", "name description");

    res.status(200).json(users);
  } catch (error) {
    console.error("Error getting users by category:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
