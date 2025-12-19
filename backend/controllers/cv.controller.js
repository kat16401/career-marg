import CV from "../models/cv.model.js";

const saveCV = async (req, res) => {
  try {
    const {
      userId,
      format,
      personalInfo,
      experience,
      education,
      skills,
      certifications,
    } = req.body;

    // 🔴 Required validations
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    if (!personalInfo?.name || !personalInfo?.email) {
      return res.status(400).json({
        success: false,
        message: "Name and Email are required",
      });
    }

    // 🔍 Check existing CV
    let cv = await CV.findOne({ userId });

    if (cv) {
      // ✅ UPDATE EXISTING CV
      cv.format = format ?? cv.format;
      cv.personalInfo = personalInfo;
      cv.experience = experience;
      cv.education = education;
      cv.skills = skills;
      cv.certifications = certifications;
      cv.updatedAt = new Date();

      await cv.save();

      return res.status(200).json({
        success: true,
        message: "CV updated successfully",
        data: cv,
      });
    } else {
      // ➕ CREATE NEW CV
      const newCV = await CV.create({
        userId,
        format,
        personalInfo,
        experience,
        education,
        skills,
        certifications,
      });

      return res.status(201).json({
        success: true,
        message: "CV created successfully",
        data: newCV,
      });
    }
  } catch (error) {
    console.error("Save CV Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save CV",
      error: error.message,
    });
  }
};

export const getCV = async (req, res) => {
  try {
    const { userId } = req.params;
    const cv = await CV.findOne({ userId });

    if (!cv) {
      return res.status(404).json({ success: false, message: "CV not found" });
    }

    res.status(200).json({ success: true, data: cv });
  } catch (error) {
    console.error("Get CV Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch CV" });
  }
};

export default {
  saveCV,
  getCV,
};
