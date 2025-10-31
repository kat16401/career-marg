import Category from "../models/category.model.js";
import User from "../models/user.model.js";
import generateToken from "../utils/generateToken.js";
import bcrypt from "bcryptjs";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, interests } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (role === "jobseeker" && (!interests || interests.length === 0)) {
      return res.status(400).json({
        message: "Jobseekers must select at least one category of interest",
      });
    }

    if (interests && interests.length > 0) {
      const categories = await Category.find({ _id: { $in: interests } });
      if (categories.length !== interests.length) {
        return res.status(400).json({
          message: "One or more selected categories are invalid",
        });
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      interests: interests || [],
    });

    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json(userResponse);
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const loginUser = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    const isPassword = await bcrypt.compare(req.body.password, user?.password);
    if (user && isPassword) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
